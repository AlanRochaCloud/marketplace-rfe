import 'package:flutter_test/flutter_test.dart';
import 'package:rfe_marketplace/main.dart';

void main() {
  testWidgets('App arranca', (tester) async {
    await tester.pumpWidget(const RfeApp());
    expect(find.textContaining('RFE'), findsWidgets);
  });
}
