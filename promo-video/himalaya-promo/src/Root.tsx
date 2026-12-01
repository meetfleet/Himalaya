import { Composition } from "remotion";
import { HimalayaPromo } from "./HimalayaPromo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
    <Composition
      id="HimalayaPromo"
      component={HimalayaPromo}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
    />
    </>
  );
};
