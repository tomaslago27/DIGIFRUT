import React from 'react';
import { Circle, G, Text as SvgText } from 'react-native-svg';
import { PriceSpotting } from '../../types';

interface MapPinProps {
  spotting: PriceSpotting;
  emoji?: string;
  onPress?: (spotting: PriceSpotting) => void;
}

/**
 * Pin visual sobre el mapa SVG.
 * Muestra un círculo con el emoji del producto y el precio.
 */
export function MapPin({ spotting, emoji, onPress }: MapPinProps) {
  const label = `$${spotting.price}`;

  return (
    <G
      onPress={() => onPress?.(spotting)}
      // react-native-svg soporta onPress en G
    >
      {/* Sombra / halo */}
      <Circle
        cx={spotting.coord_x}
        cy={spotting.coord_y}
        r={20}
        fill="rgba(0,0,0,0.35)"
      />
      {/* Círculo principal */}
      <Circle
        cx={spotting.coord_x}
        cy={spotting.coord_y}
        r={18}
        fill="#f59e0b"
        stroke="#fff"
        strokeWidth={2}
      />
      {/* Emoji del producto */}
      {emoji ? (
        <SvgText
          x={spotting.coord_x}
          y={spotting.coord_y - 2}
          fontSize={12}
          textAnchor="middle"
        >
          {emoji}
        </SvgText>
      ) : null}
      {/* Precio */}
      <SvgText
        x={spotting.coord_x}
        y={emoji ? spotting.coord_y + 11 : spotting.coord_y + 4}
        fontSize={9}
        fontWeight="bold"
        fill="#1c1c1e"
        textAnchor="middle"
      >
        {label}
      </SvgText>
    </G>
  );
}
