import pic from '../src/assets/profile.webp';

export const ProfilePhoto = () => (
  <div className="profile-photo">
    <div className="profile-frame">
      <img
        src={pic}
        alt="Xiaochi Liu"
        width={124}
        height={124}
        decoding="async"
        fetchPriority="high"
      />
      <span className="glitch-layer-1" aria-hidden="true">
        <img src={pic} alt="" className="contrast-150 brightness-125 sepia-[.5] hue-rotate-[-50deg]" />
      </span>
      <span className="glitch-layer-2" aria-hidden="true">
        <img src={pic} alt="" className="contrast-150 brightness-125 sepia-[.5] hue-rotate-[180deg]" />
      </span>
      <span className="glitch-flash" />
      <span className="scanline-layer" />
    </div>
  </div>
);
