import React, {useState, useEffect} from 'react';
import {View, StyleSheet, Button, PermissionsAndroid, Platform} from 'react-native';
import RtcEngine, {RtcLocalView, RtcRemoteView, VideoRenderMode} from 'react-native-agora';
import axios from 'axios';

const appId = 'YOUR_AGORA_APP_ID';

const VideoCallScreen = ({route, navigation}) => {
  const {channelName, consultantId} = route.params;
  const [engine, setEngine] = useState(null);
  const [joined, setJoined] = useState(false);
  const [peerIds, setPeerIds] = useState([]);

  useEffect(() => {
    init();
    return () => {
      if (engine) {
        engine.leaveChannel();
        engine.destroy();
      }
    };
  }, []);

  const init = async () => {
    if (Platform.OS === 'android') {
      await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.CAMERA,
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      ]);
    }

    const {data} = await axios.get(`https://your-api-url/api/agora-token?channel=${channelName}`, {
      headers: {
        Authorization: 'Bearer YOUR_TOKEN',
        consultantid: consultantId,
      },
    });

    const _engine = await RtcEngine.create(appId);
    await _engine.enableVideo();

    _engine.addListener('UserJoined', (uid) => {
      if (peerIds.indexOf(uid) === -1) {
        setPeerIds([...peerIds, uid]);
      }
    });

    _engine.addListener('UserOffline', (uid) => {
      setPeerIds(peerIds.filter(id => id !== uid));
    });

    _engine.addListener('JoinChannelSuccess', () => {
      setJoined(true);
    });

    await _engine.joinChannel(data.token, channelName, null, 0);
    setEngine(_engine);
  };

  return (
    <View style={styles.container}>
      {joined && <RtcLocalView.SurfaceView style={styles.local} channelId={channelName} />}
      {peerIds.map(uid => (
        <RtcRemoteView.SurfaceView
          key={uid}
          uid={uid}
          style={styles.remote}
          channelId={channelName}
          renderMode={VideoRenderMode.Hidden}
        />
      ))}
      <Button title="End Call" onPress={() => navigation.goBack()} />
    </View>
  );
};

export default VideoCallScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  local: {
    width: '100%',
    height: '40%',
  },
  remote: {
    width: '100%',
    height: '40%',
  },
});
