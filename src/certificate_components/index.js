import Dashboard from "./Dashboard";
import CertificateEditor from "./CertificateEditor";
import DataImporter from "./DataImporter";
import StyleExtractor from "./StyleExtractor";
import DirectCreator from "./DirectCreator";

const router = [
  { path: "/generator/dashboard", component: Dashboard },
  { path: "/generator/direct", component: DirectCreator },
  { path: "/generator/editor", component: CertificateEditor },
  { path: "/generator/data", component: DataImporter },
  { path: "/generator/styles", component: StyleExtractor },
  { path: "*", component: Dashboard }
];

export default router;
