package com.jarvis.assistant;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.ContentUris;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Log;

import androidx.annotation.Nullable;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Crash-safe diagnostic trail for the native engine phase.
 *
 * Every line is appended synchronously to internal storage and mirrored to
 * {@code Download/jarvis-diag.txt} through MediaStore (no storage permission
 * required on Android 10+). If the process dies inside JNI, the last mirrored
 * line still identifies the failing step.
 */
public final class Diag {
    private static final String TAG = "JarvisDiag";
    private static final String FILE_NAME = "jarvis-diag.log";
    private static final String DOWNLOAD_NAME = "jarvis-diag.txt";
    private static final long MAX_BYTES = 256 * 1024;
    private static final Object LOCK = new Object();

    @Nullable
    private static Context appContext;

    @Nullable
    private static Uri downloadUri;

    private Diag() {}

    public static void init(Context context) {
        appContext = context.getApplicationContext();
    }

    public static void log(String message) {
        synchronized (LOCK) {
            String line = new SimpleDateFormat("HH:mm:ss.SSS", Locale.US).format(new Date())
                    + " " + message;
            Log.i(TAG, line);
            appendInternal(line);
            publishToDownloads();
        }
    }

    public static String read() {
        synchronized (LOCK) {
            Context context = appContext;
            if (context == null) {
                return "";
            }

            File file = new File(context.getFilesDir(), FILE_NAME);
            if (!file.exists()) {
                return "";
            }

            try (FileInputStream input = new FileInputStream(file)) {
                byte[] buffer = new byte[(int) file.length()];
                int read = input.read(buffer);
                return read > 0 ? new String(buffer, 0, read, StandardCharsets.UTF_8) : "";
            } catch (Throwable error) {
                return "could not read log: " + error;
            }
        }
    }

    public static boolean exportNow() {
        synchronized (LOCK) {
            publishToDownloads();
            return true;
        }
    }

    private static void appendInternal(String line) {
        Context context = appContext;
        if (context == null) {
            return;
        }

        try {
            File file = new File(context.getFilesDir(), FILE_NAME);

            if (file.length() > MAX_BYTES) {
                // Keep the newest segment only.
                file.delete();
            }

            try (FileOutputStream output = new FileOutputStream(file, true)) {
                output.write((line + "\n").getBytes(StandardCharsets.UTF_8));
                output.flush();
                output.getFD().sync();
            }
        } catch (Throwable ignored) {
            // Diagnostics must never break the caller.
        }
    }

    private static void publishToDownloads() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            return;
        }

        Context context = appContext;
        if (context == null) {
            return;
        }

        String content = read();
        if (content.isEmpty()) {
            return;
        }

        ContentResolver resolver = context.getContentResolver();
        byte[] bytes = content.getBytes(StandardCharsets.UTF_8);

        try {
            if (downloadUri == null) {
                downloadUri = findDownloadUri(resolver);
            }

            if (downloadUri != null) {
                try (OutputStream output = resolver.openOutputStream(downloadUri, "wt")) {
                    if (output != null) {
                        output.write(bytes);
                        return;
                    }
                } catch (Throwable ignored) {
                    downloadUri = null;
                }
            }

            ContentValues values = new ContentValues();
            values.put(MediaStore.MediaColumns.DISPLAY_NAME, DOWNLOAD_NAME);
            values.put(MediaStore.MediaColumns.MIME_TYPE, "text/plain");
            values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);

            Uri created = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (created == null) {
                return;
            }

            try (OutputStream output = resolver.openOutputStream(created, "wt")) {
                if (output != null) {
                    output.write(bytes);
                    downloadUri = created;
                }
            }
        } catch (Throwable ignored) {
            // Internal storage still holds the log when MediaStore is unavailable.
        }
    }

    @Nullable
    private static Uri findDownloadUri(ContentResolver resolver) {
        try (Cursor cursor = resolver.query(
                MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                new String[] {MediaStore.MediaColumns._ID},
                MediaStore.MediaColumns.DISPLAY_NAME + "=?",
                new String[] {DOWNLOAD_NAME},
                MediaStore.MediaColumns.DATE_MODIFIED + " DESC")) {
            if (cursor != null && cursor.moveToFirst()) {
                return ContentUris.withAppendedId(
                        MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                        cursor.getLong(0));
            }
        } catch (Throwable ignored) {
            // Fall through to a fresh insert.
        }

        return null;
    }
}
