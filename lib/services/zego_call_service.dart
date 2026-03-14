import 'package:zego_uikit_prebuilt_call/zego_uikit_prebuilt_call.dart';
import 'package:zego_uikit_signaling_plugin/zego_uikit_signaling_plugin.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';

/// خدمة محسّنة لإدارة المكالمات الصوتية والمرئية مع Zego
class ZegoCallService {
  static final ZegoCallService _instance = ZegoCallService._internal();

  factory ZegoCallService() => _instance;

  ZegoCallService._internal();

  // معرفات Zego
  static const int _zegoAppId = 1335900570;
  static const String _zegoAppSign =
      '412035e8ee25f60dcc716b5ba608090d3d4f727320b08ccfc44e4f565867f1c3';

  static bool _isInitialized = false;
  static bool get isInitialized => _isInitialized;
  /// تهيئة خدمة Zego
  static Future<bool> initialize({
    required String userID,
    required String userName,
  }) async {
    if (_isInitialized) return true;

    try {
      debugPrint('⏳ جاري تهيئة Zego...');

      // تهيئة ZegoUIKitPrebuiltCallInvitationService
      await ZegoUIKitPrebuiltCallInvitationService().init(
        appID: _zegoAppId,
        appSign: _zegoAppSign,
        userID: userID,
        userName: userName,
        plugins: [ZegoUIKitSignalingPlugin()],
      );

      _isInitialized = true;
      debugPrint('✅ تم تهيئة Zego بنجاح');
      return true;
    } catch (e) {
      debugPrint('❌ فشل تهيئة Zego: $e');
      _isInitialized = false;
      return false;
    }
  }

  /// إجراء مكالمة فيديو
  static Future<void> startVideoCall({
    required String targetUserId,
    required String targetUserName,
    required String callId,
    required BuildContext context,
  }) async {
    try {
      debugPrint('📹 بدء مكالمة فيديو مع $targetUserName');

      await ZegoUIKitPrebuiltCallInvitationService().send(
        invitees: [
          ZegoCallUser(targetUserId, targetUserName),
        ],
        isVideoCall: true,
        callID: callId,
      );

      await _saveCallLog(
        targetUserId: targetUserId,
        callType: 'video',
      );

      _showCallSnackBar(
        context,
        'تم إرسال دعوة المكالمة الفيديو',
        Colors.green,
      );
    } catch (e) {
      debugPrint('❌ خطأ في بدء مكالمة الفيديو: $e');
      _showCallSnackBar(
        context,
        'فشل إرسال دعوة المكالمة: $e',
        Colors.red,
      );
    }
  }

  /// إجراء مكالمة صوتية
  static Future<void> startAudioCall({
    required String targetUserId,
    required String targetUserName,
    required String callId,
    required BuildContext context,
  }) async {
    try {
      debugPrint('📞 بدء مكالمة صوتية مع $targetUserName');

      await ZegoUIKitPrebuiltCallInvitationService().send(
        invitees: [
          ZegoCallUser(targetUserId, targetUserName),
        ],
        isVideoCall: false,
        callID: callId,
      );

      await _saveCallLog(
        targetUserId: targetUserId,
        callType: 'audio',
      );

      _showCallSnackBar(
        context,
        'تم إرسال دعوة المكالمة الصوتية',
        Colors.green,
      );
    } catch (e) {
      debugPrint('❌ خطأ في بدء مكالمة صوتية: $e');
      _showCallSnackBar(
        context,
        'فشل إرسال دعوة المكالمة: $e',
        Colors.red,
      );
    }
  }

  /// حفظ سجل المكالمة في Firebase
  static Future<void> _saveCallLog({
    required String targetUserId,
    required String callType,
  }) async {
    try {
      final currentUser = FirebaseAuth.instance.currentUser;
      if (currentUser == null) return;

      final callLog = {
        'callerId': currentUser.uid,
        'receiverId': targetUserId,
        'callType': callType,
        'callId': DateTime.now().millisecondsSinceEpoch.toString(),
        'timestamp': FieldValue.serverTimestamp(),
        'status': 'initiated',
      };

      await FirebaseFirestore.instance
          .collection('call_logs')
          .add(callLog);

      debugPrint('💾 تم حفظ سجل المكالمة');
    } catch (e) {
      debugPrint('❌ خطأ في حفظ سجل المكالمة: $e');
    }
  }

  static void _showCallSnackBar(
      BuildContext context,
      String message,
      Color backgroundColor,
      ) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: backgroundColor,
        duration: const Duration(seconds: 3),
      ),
    );
  }

  /// إنهاء المكالمة
  static Future<void> endCall(
      BuildContext context) async {
    try {
      debugPrint('📵 جاري إنهاء المكالمة');

      // استخدم controller لهزِّ المشغل وإنهاء المكالمة
      await ZegoUIKitPrebuiltCallController()
          .hangUp(context);

      debugPrint('✅ تم إنهاء المكالمة');
    } catch (e) {
      debugPrint('❌ خطأ في إنهاء المكالمة: $e');
    }
  }

  /// إلغاء تهيئة Zego عند خروج المستخدم
  static Future<void> uninitialize() async {
    try {
      await ZegoUIKitPrebuiltCallInvitationService().uninit();
      _isInitialized = false;
      debugPrint('✅ تم إلغاء تهيئة Zego');
    } catch (e) {
      debugPrint('❌ خطأ في إلغاء تهيئة Zego: $e');
    }
  }
}
