import S1 from "./S1/line.json";
import S1Stops from "./S1/stations.json";
import XA from "./XA/line.json";
import XAStops from "./XA/stations.json";
import XB from "./XB/line.json";
import XBStops from "./XB/stations.json";
import XC from "./XC/line.json";
import XCStops from "./XC/stations.json";
import XD from "./XD/line.json";
import XDStops from "./XD/stations.json";
import ME from "./ME/line.json";
import MEStops from "./ME/stations.json";
import MH from "./MH/line.json";
import MHStops from "./MH/stations.json";
import MK from "./MK/line.json";
import MKStops from "./MK/stations.json";
import MS from "./MS/line.json";
import MSStops from "./MS/stations.json";
import EB from "./EB/line.json";
import EBStops from "./EB/stations.json";
import ED from "./ED/line.json";
import EDStops from "./ED/stations.json";
import SK from "./SK/line.json";
import SKStops from "./SK/stations.json";
import SH from "./SH/line.json";
import SHStops from "./SH/stations.json";
import AO from "./AO/line.json";
import AOStops from "./AO/stations.json";
import HK from "./HK/line.json";
import HKStops from "./HK/stations.json";
import HA from "./HA/line.json";
import HAStops from "./HA/stations.json";
import IO from "./IO/line.json";
import IOStops from "./IO/stations.json";
import IW from "./IW/line.json";
import IWStops from "./IW/stations.json";
import PM from "./PM/line.json";
import PMStops from "./PM/stations.json";
import LR from "./LR/line.json";
import LRStops from "./LR/stations.json";
import SC from "./SC/line.json";
import SCStops from "./SC/stations.json";

export const network = [
  { ...S1, stops: S1Stops },
  { ...XA, stops: XAStops },
  { ...XB, stops: XBStops },
  { ...XC, stops: XCStops },
  { ...XD, stops: XDStops },
  { ...ME, stops: MEStops },
  { ...MH, stops: MHStops },
  { ...MK, stops: MKStops },
  { ...MS, stops: MSStops },
  { ...EB, stops: EBStops },
  { ...ED, stops: EDStops },
  { ...SK, stops: SKStops },
  { ...SH, stops: SHStops },
  { ...AO, stops: AOStops },
  { ...HK, stops: HKStops },
  { ...HA, stops: HAStops },
  { ...IO, stops: IOStops },
  { ...IW, stops: IWStops },
  { ...PM, stops: PMStops },
  { ...LR, stops: LRStops },
  { ...SC, stops: SCStops },
];
