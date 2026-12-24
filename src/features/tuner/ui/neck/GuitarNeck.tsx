import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Svg from 'react-native-svg';

import { theme } from '@/shared/theme';
import { RadioGroup } from '@/shared/ui';

import type { GuitarString } from '../../domain/guitarStrings';
import type { TuningReading } from '../../domain/tuningReading';
import { useTunerTranslation } from '../../strings';
import { tuningColors } from '../tuningColors';
import { useMeasuredSize } from '../useMeasuredSize';
import { artColors } from './artColors';
import { AutomaticPlate } from './AutomaticPlate';
import { FretboardArt } from './FretboardArt';
import { HeadstockArt } from './HeadstockArt';
import { findStringIndexAt, fitNeck, getPeg, STRING_INDEXES, type NeckFit } from './neckGeometry';
import { NeckString } from './NeckString';
import { PegButtonArt, PegPostArt } from './PegArt';
import { getPostTurn } from './pegTurn';
import { StringBurst } from './StringBurst';
import { StringMarker } from './StringMarker';
import { TurningPeg } from './TurningPeg';

interface GuitarNeckProps {
  /** Thickest string first. */
  strings: readonly GuitarString[];
  lockedString: GuitarString | null;
  reading: TuningReading | null;
  loudness: number;
  /** Rests the light while the tuner cannot hear anything. */
  isDimmed: boolean;
  onLock: (stringNumber: number | null) => void;
}

const INITIAL_SIZE = { width: 390, height: 350 };
const DIMMED_OPACITY = 0.45;
const BACKGROUND_STRING_OPACITY = 0.42;
const RESTING_STRING_OPACITY = 0.88;
const WOUND_STRING_COUNT = 3;

/** The guitar: shows which string is heard and which peg to turn, and lets a string be chosen. */
export function GuitarNeck({
  strings,
  lockedString,
  reading,
  loudness,
  isDimmed,
  onLock,
}: GuitarNeckProps) {
  const t = useTunerTranslation();
  const [size, measure] = useMeasuredSize(INITIAL_SIZE);
  const fit = fitNeck(size.width, size.height);
  const activeString = reading?.string ?? lockedString;
  const activeIndex = strings.findIndex((string) => string === activeString);
  const peg = activeIndex === -1 ? null : getPeg(activeIndex);
  const turn = reading && peg ? getPostTurn(peg.side, reading.tuning) : null;

  function lockStringUnderFinger({ nativeEvent }: GestureResponderEvent) {
    const index = findStringIndexAt({
      x: (nativeEvent.locationX - fit.origin.x) / fit.scale,
      y: nativeEvent.locationY / fit.scale,
    });
    onLock(strings[index]!.number);
  }

  return (
    <RadioGroup accessibilityLabel={t('stringSelection')} style={styles.neck}>
      <View onLayout={measure} style={[styles.drawing, isDimmed && styles.dimmed]} aria-hidden>
        <NeckArt fit={fit} turningIndex={turn === null ? null : activeIndex} />
        <Svg style={StyleSheet.absoluteFill} viewBox={getViewBox(fit)}>
          {strings.map((string, index) => {
            const isHeard = string === reading?.string;
            const isInBackground = activeString !== null && string !== activeString;
            return (
              <NeckString
                key={string.number}
                index={index}
                length={fit.neckLength}
                color={
                  isHeard
                    ? theme.colors[tuningColors[reading.tuning]]
                    : index < WOUND_STRING_COUNT
                      ? artColors.bronze
                      : artColors.steel
                }
                opacity={isInBackground ? BACKGROUND_STRING_OPACITY : RESTING_STRING_OPACITY}
                level={isHeard ? loudness : 0}
                pitch={string.frequency}
                isLocked={string === lockedString}
              />
            );
          })}
          {reading && turn !== null && (
            <TurningPeg index={activeIndex} turn={turn} color={tuningColors[reading.tuning]} />
          )}
          {reading && (
            <StringBurst
              key={activeIndex}
              index={activeIndex}
              length={fit.neckLength}
              isInTune={reading.tuning === 'in-tune'}
            />
          )}
        </Svg>
        {/* A shortcut for fingers and mice; the markers below are the real controls. */}
        <View
          onStartShouldSetResponder={() => true}
          onResponderRelease={lockStringUnderFinger}
          style={[styles.strings, { top: fit.origin.y }]}
        />
      </View>
      <AutomaticPlate
        fit={fit}
        label={t('automatic')}
        isSelected={lockedString === null}
        onSelect={() => onLock(null)}
      />
      {strings.map((string, index) => (
        <StringMarker
          key={string.number}
          string={string}
          peg={getPeg(index)}
          fit={fit}
          isLocked={string === lockedString}
          tuning={string === reading?.string ? reading.tuning : null}
          onLock={onLock}
        />
      ))}
    </RadioGroup>
  );
}

function getViewBox({ scale, origin, height }: NeckFit): string {
  const halfWidth = origin.x / scale;
  return [-halfWidth, -origin.y / scale, 2 * halfWidth, height].join(' ');
}

/** Everything that stays still, apart from what moves so that it is not painted again. */
function NeckArt({ fit, turningIndex }: { fit: NeckFit; turningIndex: number | null }) {
  return (
    <View style={styles.stillArt}>
      <Svg width="100%" height="100%" viewBox={getViewBox(fit)}>
        {STRING_INDEXES.map((index) => (
          <PegButtonArt key={index} peg={getPeg(index)} isTurning={index === turningIndex} />
        ))}
        <HeadstockArt />
        {STRING_INDEXES.map((index) => (
          <PegPostArt key={index} peg={getPeg(index)} />
        ))}
        <FretboardArt length={fit.neckLength} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  neck: { flex: 1 },
  drawing: { ...StyleSheet.absoluteFill },
  dimmed: { opacity: DIMMED_OPACITY },
  stillArt: { ...StyleSheet.absoluteFill, willChange: 'transform' },
  strings: { position: 'absolute', left: 0, right: 0, bottom: 0, cursor: 'pointer' },
});
