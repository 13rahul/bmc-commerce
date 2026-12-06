import { redirect } from 'next/navigation';

/** Original BMC frontend lives in /public/index.html — middleware rewrites `/` there.
 *  This page is only a build-time fallback if the rewrite is skipped. */
export default function HomeFallback() {
  redirect('/index.html');
}
