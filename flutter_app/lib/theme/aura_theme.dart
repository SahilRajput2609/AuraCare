import 'package:flutter/material.dart';

class AuraColors {
  static const Color canvas = Color(0xFFF8F7FF);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color ink = Color(0xFF1E1B4B);
  static const Color inkMid = Color(0xFF312E81);
  static const Color muted = Color(0xFF6B7280);
  static const Color mutedLight = Color(0xFF9CA3AF);
  static const Color primary = Color(0xFF7C3AED);
  static const Color primaryDark = Color(0xFF6D28D9);
  static const Color lavenderSoft = Color(0xFFEDE9FE);
  static const Color lavenderBorder = Color(0xFFDDD6FE);
  static const Color lavenderAccent = Color(0xFFC4B5FD);
  static const Color danger = Color(0xFFDC2626);
  static const Color dangerSoft = Color(0xFFFEF2F2);
  static const Color dangerBorder = Color(0xFFFECACA);
  static const Color success = Color(0xFF047857);
  static const Color successSoft = Color(0xFFECFDF5);
  static const Color successBorder = Color(0xFFA7F3D0);
}

class AuraTheme {
  static ThemeData get light {
    const colorScheme = ColorScheme.light(
      primary: AuraColors.primary,
      onPrimary: Colors.white,
      primaryContainer: AuraColors.lavenderSoft,
      onPrimaryContainer: AuraColors.ink,
      secondary: AuraColors.primaryDark,
      onSecondary: Colors.white,
      secondaryContainer: AuraColors.lavenderSoft,
      onSecondaryContainer: AuraColors.ink,
      tertiary: AuraColors.ink,
      onTertiary: Colors.white,
      error: AuraColors.danger,
      onError: Colors.white,
      surface: AuraColors.surface,
      onSurface: AuraColors.ink,
      onSurfaceVariant: AuraColors.muted,
      surfaceTint: Colors.transparent,
      surfaceContainerLowest: AuraColors.surface,
      surfaceContainerLow: AuraColors.canvas,
      surfaceContainer: AuraColors.canvas,
      surfaceContainerHigh: AuraColors.lavenderSoft,
      surfaceContainerHighest: AuraColors.lavenderBorder,
      outline: AuraColors.lavenderBorder,
      outlineVariant: AuraColors.lavenderSoft,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      colorScheme: colorScheme,
      primaryColor: AuraColors.primary,
      scaffoldBackgroundColor: AuraColors.canvas,
      canvasColor: AuraColors.canvas,
      dividerColor: AuraColors.lavenderSoft,
      splashColor: AuraColors.lavenderSoft.withValues(alpha: 0.5),
      highlightColor: AuraColors.lavenderSoft.withValues(alpha: 0.3),
      textTheme: const TextTheme(
        headlineMedium: TextStyle(
          color: AuraColors.ink,
          fontWeight: FontWeight.w700,
          letterSpacing: -0.4,
        ),
        headlineSmall: TextStyle(
          color: AuraColors.ink,
          fontWeight: FontWeight.w700,
          letterSpacing: -0.3,
        ),
        titleLarge: TextStyle(
          color: AuraColors.ink,
          fontWeight: FontWeight.w700,
        ),
        titleMedium: TextStyle(
          color: AuraColors.ink,
          fontWeight: FontWeight.w600,
        ),
        bodyLarge: TextStyle(color: AuraColors.ink),
        bodyMedium: TextStyle(color: AuraColors.ink),
        bodySmall: TextStyle(color: AuraColors.muted),
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: AuraColors.primary,
        foregroundColor: Colors.white,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(
          color: Colors.white,
          fontSize: 19,
          fontWeight: FontWeight.w700,
          letterSpacing: -0.2,
        ),
      ),
      cardTheme: CardThemeData(
        color: AuraColors.surface,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(24),
          side: const BorderSide(color: AuraColors.lavenderSoft, width: 1),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: AuraColors.surface,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        height: 68,
        indicatorColor: AuraColors.lavenderSoft,
        iconTheme: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return IconThemeData(
            color: selected ? AuraColors.primary : AuraColors.mutedLight,
            size: 24,
          );
        }),
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final selected = states.contains(WidgetState.selected);
          return TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w600,
            color: selected ? AuraColors.primary : AuraColors.muted,
          );
        }),
      ),
      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor: AuraColors.surface,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
        ),
      ),
      dialogTheme: DialogThemeData(
        backgroundColor: AuraColors.surface,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(24),
          side: const BorderSide(color: AuraColors.lavenderSoft),
        ),
        titleTextStyle: const TextStyle(
          color: AuraColors.ink,
          fontSize: 18,
          fontWeight: FontWeight.w700,
        ),
        contentTextStyle: const TextStyle(
          color: AuraColors.muted,
          fontSize: 14,
          height: 1.5,
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: AuraColors.surface,
        hintStyle: const TextStyle(color: AuraColors.mutedLight, fontSize: 14),
        labelStyle: const TextStyle(color: AuraColors.muted, fontSize: 14),
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: AuraColors.lavenderBorder),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: AuraColors.lavenderBorder),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: AuraColors.primary, width: 1.6),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: AuraColors.primary,
          foregroundColor: Colors.white,
          surfaceTintColor: Colors.transparent,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(24),
          ),
          textStyle: const TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          backgroundColor: AuraColors.surface,
          foregroundColor: AuraColors.ink,
          surfaceTintColor: Colors.transparent,
          side: const BorderSide(color: AuraColors.primary),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(24),
          ),
          textStyle: const TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      chipTheme: ChipThemeData(
        backgroundColor: AuraColors.lavenderSoft,
        selectedColor: AuraColors.primary,
        surfaceTintColor: Colors.transparent,
        side: const BorderSide(color: AuraColors.lavenderBorder),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
        ),
        labelStyle: const TextStyle(
          color: AuraColors.ink,
          fontSize: 13,
          fontWeight: FontWeight.w600,
        ),
        secondaryLabelStyle: const TextStyle(
          color: Colors.white,
          fontSize: 13,
          fontWeight: FontWeight.w600,
        ),
      ),
      segmentedButtonTheme: SegmentedButtonThemeData(
        style: ButtonStyle(
          backgroundColor: WidgetStateProperty.resolveWith((states) {
            return states.contains(WidgetState.selected)
                ? AuraColors.primary
                : AuraColors.lavenderSoft;
          }),
          foregroundColor: WidgetStateProperty.resolveWith((states) {
            return states.contains(WidgetState.selected)
                ? Colors.white
                : AuraColors.ink;
          }),
          side: WidgetStateProperty.all(
            const BorderSide(color: AuraColors.lavenderBorder),
          ),
        ),
      ),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: AuraColors.ink,
        contentTextStyle: const TextStyle(
          color: Colors.white,
          fontSize: 13,
          fontWeight: FontWeight.w600,
        ),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(24),
        ),
      ),
    );
  }
}

class AuraLogo extends StatelessWidget {
  final double size;
  final bool borderHighlight;

  const AuraLogo({
    super.key,
    this.size = 40,
    this.borderHighlight = false,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(size * 0.28),
        border: borderHighlight
            ? Border.all(
                color: Colors.white.withValues(alpha: 0.28),
                width: 1.5,
              )
            : null,
        boxShadow: [
          BoxShadow(
            color: AuraColors.primary.withValues(alpha: 0.18),
            blurRadius: 10,
            offset: const Offset(0, 3),
          ),
        ],
      ),
      child: CustomPaint(
        size: Size.square(size),
        painter: _AuraLogoPainter(),
      ),
    );
  }
}

class _AuraLogoPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final sx = w / 64.0;
    final sy = h / 64.0;

    final bgPaint = Paint()..color = AuraColors.primary;
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(0, 0, w, h),
        Radius.circular(18 * sx),
      ),
      bgPaint,
    );

    canvas.drawCircle(
      Offset(32 * sx, 32 * sy),
      20 * sx,
      Paint()..color = Colors.white.withValues(alpha: 0.16),
    );
    canvas.drawCircle(
      Offset(32 * sx, 32 * sy),
      14 * sx,
      Paint()..color = Colors.white.withValues(alpha: 0.18),
    );

    final outerDrop = Path()
      ..moveTo(32 * sx, 16 * sy)
      ..cubicTo(28 * sx, 22.8 * sy, 22 * sx, 27.2 * sy, 22 * sx, 34.4 * sy)
      ..cubicTo(22 * sx, 40.2 * sy, 26.4 * sx, 45 * sy, 32 * sx, 45 * sy)
      ..cubicTo(37.6 * sx, 45 * sy, 42 * sx, 40.2 * sy, 42 * sx, 34.4 * sy)
      ..cubicTo(42 * sx, 27.2 * sy, 36 * sx, 22.8 * sy, 32 * sx, 16 * sy)
      ..close();
    canvas.drawPath(outerDrop, Paint()..color = Colors.white);

    final innerDrop = Path()
      ..moveTo(32 * sx, 27 * sy)
      ..cubicTo(30.2 * sx, 30 * sy, 28 * sx, 32 * sy, 28 * sx, 34.8 * sy)
      ..cubicTo(28 * sx, 37.1 * sy, 29.8 * sx, 39 * sy, 32 * sx, 39 * sy)
      ..cubicTo(34.2 * sx, 39 * sy, 36 * sx, 37.1 * sy, 36 * sx, 34.8 * sy)
      ..cubicTo(36 * sx, 32 * sy, 33.8 * sx, 30 * sy, 32 * sx, 27 * sy)
      ..close();
    canvas.drawPath(innerDrop, Paint()..color = AuraColors.primary);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class AuraCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry? padding;
  final EdgeInsetsGeometry? margin;
  final Color? color;
  final Color? borderColor;
  final double radius;
  final VoidCallback? onTap;

  const AuraCard({
    super.key,
    required this.child,
    this.padding,
    this.margin,
    this.color,
    this.borderColor,
    this.radius = 24,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final container = Container(
      margin: margin,
      decoration: BoxDecoration(
        color: color ?? AuraColors.surface,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(
          color: borderColor ?? AuraColors.lavenderSoft,
          width: 1,
        ),
      ),
      child: Material(
        color: Colors.transparent,
        borderRadius: BorderRadius.circular(radius),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(radius),
          child: Padding(
            padding: padding ?? const EdgeInsets.all(16),
            child: child,
          ),
        ),
      ),
    );
    return container;
  }
}
