import { redirect } from 'next/navigation';

/** The portfolio used to live at /collection. Old links keep working. */
export default function CollectionRedirect() {
  redirect('/portfolio');
}
