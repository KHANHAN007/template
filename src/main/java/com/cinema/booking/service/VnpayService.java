package com.cinema.booking.service;

import com.cinema.booking.config.VnpayProperties;
import com.cinema.booking.dto.BookingSession;
import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@Service
public class VnpayService {

    private static final Logger log = LoggerFactory.getLogger(VnpayService.class);

    private static final String VERSION = "2.1.0";
    private static final String COMMAND = "pay";
    private static final String CURRENCY = "VND";
    private static final String LOCALE = "vn";
    private static final String ORDER_TYPE = "other";
    private static final ZoneId VNPAY_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter VNPAY_TIME = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final VnpayProperties properties;

    public VnpayService(VnpayProperties properties) {
        this.properties = properties;
    }

    public String createPaymentUrl(BookingSession session, HttpServletRequest request) {
        validateConfig();
        String txnRef = "VNP" + System.currentTimeMillis();
        session.setPaymentTxnRef(txnRef);

        LocalDateTime now = LocalDateTime.now(VNPAY_ZONE);
        Map<String, String> params = new TreeMap<>();
        params.put("vnp_Version", VERSION);
        params.put("vnp_Command", COMMAND);
        params.put("vnp_TmnCode", clean(properties.getTmnCode()));
        params.put("vnp_Amount", toVnpayAmount(session.getTotalPrice()));
        params.put("vnp_CurrCode", CURRENCY);
        params.put("vnp_TxnRef", txnRef);
        params.put("vnp_OrderInfo", "Thanh toan dat ve " + txnRef);
        params.put("vnp_OrderType", ORDER_TYPE);
        params.put("vnp_Locale", LOCALE);
        params.put("vnp_ReturnUrl", returnUrl(request));
        params.put("vnp_IpAddr", clientIp(request));
        params.put("vnp_CreateDate", VNPAY_TIME.format(now));
        params.put("vnp_ExpireDate", VNPAY_TIME.format(now.plusMinutes(15)));

        String queryString = buildQueryString(params);
        String secureHash = hmacSHA512(clean(properties.getHashSecret()), queryString);
        String paymentUrl = clean(properties.getPayUrl()) + "?" + queryString + "&vnp_SecureHash=" + secureHash;

        log.info("VNPAY sorted params before hash: {}", sortedParams(params));
        log.info("VNPAY hashData: {}", queryString);
        log.info("VNPAY generated secureHash: {}", secureHash);
        log.info("VNPAY payment URL: {}", paymentUrl);

        return paymentUrl;
    }

    public VnpayResult verifyReturn(Map<String, String[]> parameterMap, BookingSession session) {
        validateConfig();
        Map<String, String> fields = new TreeMap<>();
        parameterMap.forEach((key, values) -> {
            if (values != null && values.length > 0 && values[0] != null && !values[0].isBlank()) {
                fields.put(key, values[0]);
            }
        });

        String receivedHash = fields.get("vnp_SecureHash");
        String hashData = buildQueryString(unsignedParams(fields));
        String expectedHash = hmacSHA512(clean(properties.getHashSecret()), hashData);

        log.info("VNPAY return sorted params before hash: {}", sortedParams(unsignedParams(fields)));
        log.info("VNPAY return hashData: {}", hashData);
        log.info("VNPAY received secureHash: {}", receivedHash);
        log.info("VNPAY recalculated secureHash: {}", expectedHash);

        if (!verifyReturnSignature(fields)) {
            return VnpayResult.invalid("Sai chữ ký thanh toán VNPAY");
        }

        String txnRef = fields.get("vnp_TxnRef");
        if (session == null || session.getPaymentTxnRef() == null || !session.getPaymentTxnRef().equals(txnRef)) {
            return VnpayResult.invalid("Phiên thanh toán không hợp lệ hoặc đã hết hạn");
        }

        String returnedAmount = fields.get("vnp_Amount");
        if (!toVnpayAmount(session.getTotalPrice()).equals(returnedAmount)) {
            return VnpayResult.invalid("Số tiền thanh toán không khớp");
        }

        boolean success = "00".equals(fields.get("vnp_ResponseCode"))
            && "00".equals(fields.get("vnp_TransactionStatus"));
        if (!success) {
            return VnpayResult.failed(fields.getOrDefault("vnp_ResponseCode", "unknown"));
        }

        String transactionNo = fields.getOrDefault("vnp_TransactionNo", "NO_TXN");
        return VnpayResult.success(txnRef + "_" + transactionNo);
    }

    private String returnUrl(HttpServletRequest request) {
        return ServletUriComponentsBuilder.fromRequestUri(request)
            .replacePath(properties.getReturnPath())
            .replaceQuery(null)
            .build()
            .toUriString();
    }

    private String toVnpayAmount(BigDecimal amount) {
        long vnpAmount = amount.setScale(0, RoundingMode.HALF_UP)
            .multiply(BigDecimal.valueOf(100))
            .longValueExact();
        return Long.toString(vnpAmount);
    }

    public String buildHashData(Map<String, String> params) {
        return buildQueryString(unsignedParams(params));
    }

    public String buildQueryString(Map<String, String> params) {
        StringBuilder builder = new StringBuilder();
        List<String> fieldNames = sortedFieldNames(params);
        for (String fieldName : fieldNames) {
            String value = params.get(fieldName);
            if (!builder.isEmpty()) {
                builder.append('&');
            }
            builder.append(encode(fieldName)).append('=').append(encode(value));
        }
        return builder.toString();
    }

    public boolean verifyReturnSignature(Map<String, String> params) {
        String receivedHash = params.get("vnp_SecureHash");
        if (receivedHash == null || receivedHash.isBlank()) {
            return false;
        }
        String expectedHash = hmacSHA512(clean(properties.getHashSecret()), buildQueryString(unsignedParams(params)));
        return expectedHash.equalsIgnoreCase(receivedHash);
    }

    public String hmacSHA512(String key, String data) {
        try {
            Mac hmac = Mac.getInstance("HmacSHA512");
            hmac.init(new SecretKeySpec(clean(key).getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            byte[] bytes = hmac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder result = new StringBuilder(bytes.length * 2);
            for (byte item : bytes) {
                result.append(String.format("%02x", item & 0xff));
            }
            return result.toString();
        } catch (Exception ex) {
            throw new IllegalStateException("Không thể tạo chữ ký VNPAY", ex);
        }
    }

    private Map<String, String> unsignedParams(Map<String, String> params) {
        Map<String, String> unsigned = new TreeMap<>();
        params.forEach((key, value) -> {
            if (key != null
                && value != null
                && !value.isBlank()
                && !"vnp_SecureHash".equals(key)
                && !"vnp_SecureHashType".equals(key)) {
                unsigned.put(key, value);
            }
        });
        return unsigned;
    }

    private List<String> sortedFieldNames(Map<String, String> params) {
        List<String> fieldNames = new ArrayList<>();
        params.forEach((key, value) -> {
            if (key != null && value != null && !value.isBlank()) {
                fieldNames.add(key);
            }
        });
        Collections.sort(fieldNames);
        return fieldNames;
    }

    private Map<String, String> sortedParams(Map<String, String> params) {
        Map<String, String> sorted = new LinkedHashMap<>();
        for (String fieldName : sortedFieldNames(params)) {
            sorted.put(fieldName, params.get(fieldName));
        }
        return sorted;
    }

    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.US_ASCII);
    }

    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-FORWARDED-FOR");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        String remoteAddr = request.getRemoteAddr();
        return "0:0:0:0:0:0:0:1".equals(remoteAddr) ? "127.0.0.1" : remoteAddr;
    }

    private void validateConfig() {
        if (isBlank(properties.getTmnCode()) || isBlank(properties.getHashSecret()) || isBlank(properties.getPayUrl())) {
            throw new IllegalStateException("Thiếu cấu hình VNPAY sandbox");
        }
        log.info("VNPAY config: tmnCode={}, payUrl={}, returnPath={}, hashSecretLength={}",
            clean(properties.getTmnCode()), clean(properties.getPayUrl()), clean(properties.getReturnPath()),
            clean(properties.getHashSecret()).length());
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isBlank();
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }

    public record VnpayResult(boolean valid, boolean success, String transactionId, String message) {

        static VnpayResult success(String transactionId) {
            return new VnpayResult(true, true, transactionId, null);
        }

        static VnpayResult failed(String responseCode) {
            return new VnpayResult(true, false, null, "Thanh toán VNPAY thất bại. Mã lỗi: " + responseCode);
        }

        static VnpayResult invalid(String message) {
            return new VnpayResult(false, false, null, message);
        }
    }
}
