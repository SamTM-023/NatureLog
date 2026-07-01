import type { NavigatorScreenParams } from '@react-navigation/native';
import type { IdentificationResult, LocationInfo, MediaType } from '../types';

export type TabParamList = {
  Scan: undefined;
  Collection: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Result: {
    result: IdentificationResult;
    photoUri: string;
    base64: string;
    mediaType: MediaType;
    location: LocationInfo | null;
  };
  SpeciesDetail: { speciesKey: string };
};
