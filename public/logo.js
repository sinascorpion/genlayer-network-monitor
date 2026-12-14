export function logoUrl(uri) {
  if (typeof uri !== 'string' || uri.length > 2048) return null;
  const trimmed = uri.trim();
  if (/^ipfs:\/\/[a-zA-Z0-9]+(?:\/[a-zA-Z0-9._~!$&'()*+,;=:@%/-]*)?$/.test(trimmed)) return `https://ipfs.io/ipfs/${trimmed.slice(7)}`;
  try { const url = new URL(trimmed); return url.protocol === 'https:' && !url.username && !url.password ? url.href : null; } catch { return null; }
}
export function createAvatar(uri, name, large = false) {
  const wrapper = document.createElement('span'); wrapper.className = `avatar${large ? ' avatar-large' : ''}`;
  const fallback = document.createElement('span'); fallback.className = 'avatar-fallback'; fallback.textContent = (name || '?').trim().charAt(0).toUpperCase() || '?'; fallback.setAttribute('aria-hidden', 'true'); wrapper.append(fallback);
  const url = logoUrl(uri);
  if (url) { const image=document.createElement('img'); image.alt=''; image.loading='lazy'; image.referrerPolicy='no-referrer'; image.addEventListener('load',()=>{fallback.hidden=true;}); image.addEventListener('error',()=>{image.remove();fallback.hidden=false;}); image.src=url; wrapper.append(image); }
  return wrapper;
}
