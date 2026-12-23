const designWidth = 1980;
const designHeight = 1120;
const desktop = 1200;

export function fitToScreen() {
  const root = document.documentElement;
  const update = () => {
    const ratio = Math.min(innerWidth / designWidth, innerHeight / designHeight);
    const zoom = innerWidth < desktop ? 1 : Math.round(Math.min(1, Math.max(0.8, ratio)) * 100) / 100;
    root.style.zoom = String(zoom);
    root.style.setProperty('--zoom', String(zoom));
  };
  update();
  addEventListener('resize', update);
}
