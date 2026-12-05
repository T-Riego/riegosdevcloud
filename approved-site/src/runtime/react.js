// All browser modules share the React instance used by the captured 3D renderer.
const vendorUrl = new URL("/assets/src-BIbJHQ1O.js", location.origin).href;
const vendor = await import(/* @vite-ignore */ vendorUrl);
export const React = vendor.c(vendor.a());
export const jsx = vendor.r();
export const createRoot = vendor.c(vendor.i(), 1).createRoot;
export default React;
