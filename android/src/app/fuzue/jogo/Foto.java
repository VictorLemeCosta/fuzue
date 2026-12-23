package app.fuzue.jogo;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Só conhece um arquivo, a selfie em cache; o endereço pedido nunca vira caminho. */
public class Foto extends ContentProvider {
  static final Uri SELFIE = Uri.parse("content://app.fuzue.jogo.foto/selfie.jpg");
  static File arquivo(Context c) { return new File(c.getCacheDir(), "selfie.jpg"); }
  @Override public boolean onCreate() { return true; }
  @Override public String getType(Uri u) { return "image/jpeg"; }
  @Override public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException {
    if (!SELFIE.equals(u)) throw new FileNotFoundException();
    return ParcelFileDescriptor.open(arquivo(getContext()), ParcelFileDescriptor.parseMode(modo));
  }
  @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
    MatrixCursor c = new MatrixCursor(new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
    c.addRow(new Object[] {"selfie.jpg", arquivo(getContext()).length()});
    return c;
  }
  @Override public Uri insert(Uri u, ContentValues v) { return null; }
  @Override public int delete(Uri u, String s, String[] a) { return 0; }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
