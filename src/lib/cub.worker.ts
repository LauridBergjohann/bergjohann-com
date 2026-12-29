import type { CubView } from './cubPose.js';
import { cubView } from './cubView.js';

// Build shaders before the first portal frame. Each frame carries the
// projection of its own centre so its pose and screen position stay in sync.
const canvas = new OffscreenCanvas(32, 20);
const view = cubView(canvas);
view.draw(1);
self.onmessage = ({
	data
}: {
	data: { width: number; progress: number; departing: boolean; view: CubView };
}) => {
	if (canvas.width !== data.width) view.resize(data.width);
	const transform = view.draw(data.progress, data.departing, data.view);
	const bitmap = canvas.transferToImageBitmap();
	self.postMessage({ bitmap, transform }, { transfer: [bitmap] });
};
