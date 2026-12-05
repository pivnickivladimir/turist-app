package com.pasijans.turist.service;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

/**
 * Cuva dokumente zahteva ponudjaca na disku, van javnog dela sajta. Fajl se dobija samo preko
 * admin endpointa. Vrsta fajla se proverava po sadrzaju (prvi bajtovi), ne po imenu ni po zaglavlju.
 */
@Component
public class SkladisteDokumenata {

	private static final Logger log = LoggerFactory.getLogger(SkladisteDokumenata.class);

	private final Path folder;

	public SkladisteDokumenata(@Value("${app.dokumenti.folder}") String folder) {
		this.folder = Path.of(folder).toAbsolutePath().normalize();
	}

	/** Sacuvan fajl: ime na disku i vrsta utvrdjena iz sadrzaja. */
	public record SacuvanFajl(String fajl, String vrsta, long velicina) {
	}

	/**
	 * Vrsta fajla po sadrzaju: application/pdf, image/jpeg ili image/png; null ako nije dozvoljena.
	 */
	public String vrsta(MultipartFile f) {
		byte[] p;
		try (InputStream in = f.getInputStream()) {
			p = in.readNBytes(8);
		} catch (IOException e) {
			return null;
		}
		if (pocinje(p, 0x25, 0x50, 0x44, 0x46)) { // %PDF
			return "application/pdf";
		}
		if (pocinje(p, 0xFF, 0xD8, 0xFF)) {
			return "image/jpeg";
		}
		if (pocinje(p, 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A)) {
			return "image/png";
		}
		return null;
	}

	/**
	 * Upisuje fajl pod nasumicnim imenom. Ako se transakcija ponisti, fajl se brise, da na disku ne ostanu
	 * dokumenti bez zahteva.
	 */
	public SacuvanFajl sacuvaj(MultipartFile f, String vrsta) {
		String ekstenzija = switch (vrsta) {
			case "application/pdf" -> ".pdf";
			case "image/png" -> ".png";
			default -> ".jpg";
		};
		String ime = UUID.randomUUID() + ekstenzija;
		try {
			Files.createDirectories(folder);
			try (InputStream in = f.getInputStream()) {
				Files.copy(in, putanja(ime), StandardCopyOption.REPLACE_EXISTING);
			}
		} catch (IOException e) {
			throw new UncheckedIOException("Dokument nije sacuvan", e);
		}
		if (TransactionSynchronizationManager.isSynchronizationActive()) {
			TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
				@Override
				public void afterCompletion(int status) {
					if (status != STATUS_COMMITTED) {
						obrisi(ime);
					}
				}
			});
		}
		return new SacuvanFajl(ime, vrsta, f.getSize());
	}

	public Resource procitaj(String fajl) {
		return new FileSystemResource(putanja(fajl));
	}

	/** Brise fajlove tek kad se transakcija uspesno zavrsi (da ne nestanu ako odluka ne prodje). */
	public void obrisiPosleUspeha(List<String> fajlovi) {
		if (fajlovi.isEmpty()) {
			return;
		}
		if (!TransactionSynchronizationManager.isSynchronizationActive()) {
			fajlovi.forEach(this::obrisi);
			return;
		}
		TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
			@Override
			public void afterCommit() {
				fajlovi.forEach(SkladisteDokumenata.this::obrisi);
			}
		});
	}

	private void obrisi(String fajl) {
		try {
			Files.deleteIfExists(putanja(fajl));
		} catch (IOException e) {
			log.warn("Dokument {} nije obrisan sa diska: {}", fajl, e.getMessage());
		}
	}

	/** Putanja unutar foldera; ime dolazi iz baze, ali svejedno ne dozvoljavamo izlazak iz foldera. */
	private Path putanja(String fajl) {
		Path p = folder.resolve(fajl).normalize();
		if (!p.startsWith(folder)) {
			throw new IllegalArgumentException("Neispravno ime fajla");
		}
		return p;
	}

	private static boolean pocinje(byte[] p, int... potpis) {
		if (p.length < potpis.length) {
			return false;
		}
		return Arrays.equals(Arrays.copyOf(p, potpis.length), toBytes(potpis));
	}

	private static byte[] toBytes(int[] niz) {
		byte[] b = new byte[niz.length];
		for (int i = 0; i < niz.length; i++) {
			b[i] = (byte) niz[i];
		}
		return b;
	}
}
