import { SetMetadata } from '@nestjs/common';

export const SKIP_RESPONSE_WRAP = 'skipResponseWrap';

/**
 * Bỏ qua `ResponseInterceptor` cho endpoint trả về stream/file thô
 * hoặc cần shape tự do (vd OAuth redirect).
 */
export const SkipResponseWrap = () => SetMetadata(SKIP_RESPONSE_WRAP, true);
