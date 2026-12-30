import { memo } from "react";
import { sanctuaryArt } from "../sanctuaries";

function SanctuaryArt({ theme, thumbnail = false, onError }) {
  const art = sanctuaryArt(theme);
  return (
    <img
      className="sanctuary-image"
      src={art.src}
      srcSet={art.srcSet}
      sizes={
        thumbnail
          ? "(max-width: 650px) 28vw, 150px"
          : "(max-width: 650px) 51vw, (max-width: 900px) 54vw, calc(54vw - 180px)"
      }
      width="960"
      height="640"
      alt=""
      aria-hidden="true"
      loading={thumbnail ? "lazy" : "eager"}
      fetchPriority={thumbnail ? "low" : "high"}
      decoding="async"
      draggable="false"
      onError={onError}
    />
  );
}
export default memo(SanctuaryArt);
