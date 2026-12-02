import { permanentRedirect } from "next/navigation";

/** /projects used to list every case study; the Case Studies page (/case-studies, in the main menu) does that now.
 *  Old links land there. Single case studies stay at /projects/[slug]. */
export default function ProjectsIndex() {
  permanentRedirect("/case-studies");
}
