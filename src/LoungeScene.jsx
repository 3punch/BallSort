import { memo, useState } from "react";
import SanctuaryArt from "./components/SanctuaryArt";
import VectorLounge from "./components/VectorLounge";

function LoungeScene({ theme = "midnight" }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <VectorLounge />;
  return (
    <div className="lounge-scene sanctuary-scene" aria-hidden="true">
      <SanctuaryArt theme={theme} onError={() => setFailed(true)} />
      <span className="sanctuary-vignette" />
    </div>
  );
}
export default memo(LoungeScene);
