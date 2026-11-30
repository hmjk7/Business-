import { useState, type ImgHTMLAttributes } from 'react';
import { getImage } from '../utils/format';

export default function ProductImage({ src, alt, className = '', ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false);
  return <img src={failed ? getImage('watch-01') : src} alt={alt} className={className} loading={props.loading ?? 'lazy'} onError={() => setFailed(true)} {...props} />;
}
