import React from 'react';
import {TouchableOpacity, Text, ActivityIndicator, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {globalStyles} from '../../../styles/globalStyles';
import {theme} from '../../../styles/theme';

const Button = ({
  onPress,
  title,
  loading,
  style,
  textStyle,
  width,
  disabled,
  textColor,
  isCancelButton = false,
}) => {
  return (
   <View>
  {isCancelButton ? (
    // Cancel button with gradient border
    <LinearGradient
      colors={[theme.colors.primary, theme.colors.secondary]} // Green gradient border
      start={{x: 0, y: 0}}
      end={{x: 1, y: 0}}
      style={{
        borderRadius: theme.borderRadius.large,
        paddingVertical: 2,
        width: width || 'auto',
        marginLeft: 10, // Align with the main button
      }}>
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        style={[
          {
            backgroundColor: '#fff',
            borderRadius: theme.borderRadius.medium,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 15,
            paddingHorizontal: 36,
            marginLeft: 10,
          },
          style,
        ]}
        activeOpacity={0.9}>
        {loading ? (
          <ActivityIndicator color={textColor || theme.colors.primary} size={25} />
        ) : (
          <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          allowFontScaling
            style={[
              globalStyles.buttonText,
              textStyle,
              {color: textColor || theme.colors.primary},
            ]}>
            {title}
          </Text>
        )}
      </TouchableOpacity>
    </LinearGradient>
  ) : (
    // Regular gradient-filled button
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        {
          width: width || 'auto',
        },
        style,
      ]}
      activeOpacity={0.9}>
      <LinearGradient
        colors={[theme.colors.primary, theme.colors.secondary]}
        start={{x: 0.5, y: 0}}
        end={{x: 0.5, y: 1}}
        style={[
          globalStyles.buttonPrimary,
          {
            width: '100%',
            borderRadius: theme.borderRadius.large,
          },
        ]}>
        {loading ? (
          <ActivityIndicator color={textColor || '#fff'} size={25} />
        ) : (
          <Text
            style={[
              globalStyles.buttonText,
              textStyle,
              {color: textColor || '#fff'},
            ]}>
            {title}
          </Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  )}
</View>

  );
};

export default Button;
