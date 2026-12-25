/** Saves a blob to the user's computer under the given file name. */
export function downloadFile(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Free the memory after the browser has picked the file up.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** File name the backend sent in `Content-Disposition`, or the fallback. */
export function getDownloadFileName(
  response: { headers?: any },
  fallback: string,
): string {
  const header = response.headers?.["content-disposition"];
  return header?.match(/filename="?([^";]+)"?/)?.[1] ?? fallback;
}
