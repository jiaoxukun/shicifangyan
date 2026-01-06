// 海报生成工具函数
import html2canvas from 'html2canvas';
import { toPng } from 'html-to-image';

export interface PosterOptions {
  type?: 'poem' | 'recitation' | 'location';
  element: HTMLElement;
  filename?: string;
  scale?: number;
  backgroundColor?: string;
}

/**
 * 等待字体和DOM渲染完成
 */
async function waitForRender(element: HTMLElement): Promise<void> {
  // 等待 DOM 字体加载
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  // 强制重绘确保元素完全渲染
  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.position = 'absolute';
  clone.style.left = '-9999px';
  clone.style.visibility = 'hidden';
  clone.style.display = 'block';
  document.body.appendChild(clone);
  await new Promise(resolve => requestAnimationFrame(resolve));
  document.body.removeChild(clone);
}

/**
 * 生成海报图片 - 使用 html-to-image
 */
export async function generatePoster(options: PosterOptions): Promise<string> {
  const { element, scale = 2, backgroundColor } = options;

  // 确保元素可见
  const originalDisplay = element.style.display;
  const originalPosition = element.style.position;
  const originalVisibility = element.style.visibility;

  element.style.display = 'block';
  element.style.position = 'relative';
  element.style.visibility = 'visible';

  // 等待渲染完成
  await waitForRender(element);

  try {
    // 使用 html-to-image 生成图片（更好的字体支持）
    const dataUrl = await toPng(element, {
      pixelRatio: scale,
      backgroundColor: backgroundColor || undefined,
      width: 375,
      height: element.scrollHeight || undefined,
      style: {
        transform: 'none',
        transformOrigin: 'unset',
      },
      skipAutoScale: true,
      cacheBust: false,
    });

    return dataUrl;
  } catch (error) {
    console.warn('html-to-image failed, falling back to html2canvas:', error);

    // 回退到 html2canvas
    const canvas = await html2canvas(element, {
      scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: backgroundColor || null,
      logging: false,
      width: 375,
      height: element.scrollHeight || 667,
      windowWidth: 375,
      windowHeight: element.scrollHeight || 667,
    });

    return canvas.toDataURL('image/png', 1.0);
  } finally {
    // 恢复原始状态
    element.style.display = originalDisplay;
    element.style.position = originalPosition;
    element.style.visibility = originalVisibility;
  }
}

/**
 * 下载海报图片
 */
export async function downloadPoster(options: PosterOptions): Promise<void> {
  const { element, filename = 'poster' } = options;

  const dataUrl = await generatePoster(options);

  // 创建下载链接
  const link = document.createElement('a');
  link.download = `${filename}_${Date.now()}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * 分享海报（生成图片后可通过微信等分享）
 */
export async function sharePoster(options: PosterOptions): Promise<{
  dataUrl: string;
  blob: Blob;
}> {
  const { element } = options;

  const dataUrl = await generatePoster(options);

  // 转换为 Blob
  const base64 = dataUrl.split(',')[1];
  const blob = base64ToBlob(base64, 'image/png');

  return {
    dataUrl,
    blob,
  };
}

/**
 * 辅助函数：base64 转 Blob
 */
function base64ToBlob(base64: string, mimeType: string): Blob {
  const bytes = atob(base64);
  const ab = new ArrayBuffer(bytes.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < bytes.length; i++) {
    ia[i] = bytes.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeType });
}

/**
 * 复制海报图片到剪贴板（用于分享）
 */
export async function copyPosterToClipboard(options: PosterOptions): Promise<boolean> {
  const { element } = options;

  try {
    const dataUrl = await generatePoster(options);
    const base64 = dataUrl.split(',')[1];
    const blob = base64ToBlob(base64, 'image/png');

    // 使用 Clipboard API
    await navigator.clipboard.write([
      new ClipboardItem({
        'image/png': blob,
      }),
    ]);

    return true;
  } catch (error) {
    console.error('复制到剪贴板失败:', error);
    return false;
  }
}

/**
 * 检查是否支持分享 API
 */
export function canShare(): boolean {
  return 'share' in navigator || 'canShare' in navigator;
}

/**
 * 使用 Web Share API 分享
 */
export async function nativeShare(
  options: PosterOptions,
  title: string,
  text: string
): Promise<boolean> {
  if (!canShare()) {
    return false;
  }

  try {
    const { blob } = await sharePoster(options);

    const file = new File([blob], 'poster.png', { type: 'image/png' });

    if (navigator.canShare && !navigator.canShare({ files: [file] })) {
      return false;
    }

    await navigator.share({
      title,
      text,
      files: [file],
    });

    return true;
  } catch (error) {
    console.error('分享失败:', error);
    return false;
  }
}
