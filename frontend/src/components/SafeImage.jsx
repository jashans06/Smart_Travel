import { getAssetUrl } from "../services/api";

const fallbackImage =
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800";

const SafeImage = ({ src, alt, fallbackSrc = fallbackImage, ...props }) => (
  <img
    src={getAssetUrl(src) || fallbackSrc}
    alt={alt}
    onError={(event) => {
      event.currentTarget.onerror = null;
      event.currentTarget.src = fallbackSrc;
    }}
    {...props}
  />
);

export default SafeImage;
