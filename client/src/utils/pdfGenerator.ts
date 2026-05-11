import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import type { Booking, Movie, Showtime, Theater } from '@/types';
import dayjs from 'dayjs';

export interface TicketData {
    booking: Booking;
    movie: Movie;
    showtime: Showtime;
    theater: Theater;
    seatNumbers: string[];
}

export const generateTicketPDF = async (ticketData: TicketData): Promise<void> => {
    const { booking, movie, showtime, theater, seatNumbers } = ticketData;

    try {
        // Create new PDF document
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
        });

        // Set colors
        const primaryColor = '#1890ff';
        const darkColor = '#000000';
        const grayColor = '#666666';

        // Header background
        doc.setFillColor(24, 144, 255); // Primary blue
        doc.rect(0, 0, 210, 40, 'F');

        // Cinema logo text
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(28);
        doc.setFont('helvetica', 'bold');
        doc.text('CINEMA BOOKING', 105, 20, { align: 'center' });
        doc.setFontSize(14);
        doc.text('VÉ ĐIỆN TỬ / E-TICKET', 105, 30, { align: 'center' });

        // Movie title
        doc.setTextColor(darkColor);
        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.text(movie.title.toUpperCase(), 105, 55, { align: 'center' });

        // English title
        if (movie.englishTitle) {
            doc.setFontSize(12);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(grayColor);
            doc.text(movie.englishTitle, 105, 63, { align: 'center' });
        }

        // Divider line
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.line(20, 70, 190, 70);

        // Ticket information
        let yPos = 85;
        const leftCol = 25;
        const rightCol = 110;

        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(darkColor);

        // Left column
        doc.text('Mã đặt vé:', leftCol, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(booking.bookingCode, leftCol + 35, yPos);

        yPos += 10;
        doc.setFont('helvetica', 'bold');
        doc.text('Rạp chiếu:', leftCol, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(theater.name, leftCol + 35, yPos);

        yPos += 10;
        doc.setFont('helvetica', 'bold');
        doc.text('Địa chỉ:', leftCol, yPos);
        doc.setFont('helvetica', 'normal');
        const addressLines = doc.splitTextToSize(theater.address, 60);
        doc.text(addressLines, leftCol + 35, yPos);

        yPos += addressLines.length * 5 + 5;
        doc.setFont('helvetica', 'bold');
        doc.text('Ngày chiếu:', leftCol, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(dayjs(showtime.date).format('DD/MM/YYYY'), leftCol + 35, yPos);

        yPos += 10;
        doc.setFont('helvetica', 'bold');
        doc.text('Giờ chiếu:', leftCol, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(showtime.time, leftCol + 35, yPos);

        // Right column
        yPos = 85;
        doc.setFont('helvetica', 'bold');
        doc.text('Định dạng:', rightCol, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(showtime.format, rightCol + 35, yPos);

        yPos += 10;
        doc.setFont('helvetica', 'bold');
        doc.text('Ngôn ngữ:', rightCol, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(showtime.language || 'Phụ đề Việt', rightCol + 35, yPos);

        yPos += 10;
        doc.setFont('helvetica', 'bold');
        doc.text('Ghế ngồi:', rightCol, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(seatNumbers.join(', '), rightCol + 35, yPos);

        yPos += 10;
        doc.setFont('helvetica', 'bold');
        doc.text('Số vé:', rightCol, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(seatNumbers.length.toString(), rightCol + 35, yPos);

        yPos += 10;
        doc.setFont('helvetica', 'bold');
        doc.text('Tổng tiền:', rightCol, yPos);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(primaryColor);
        doc.text(
            new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
            }).format(booking.totalPrice),
            rightCol + 35,
            yPos
        );

        // Generate QR Code
        const qrData = JSON.stringify({
            bookingCode: booking.bookingCode,
            movieId: movie.id,
            showtimeId: showtime.id,
            seats: seatNumbers,
            total: booking.totalPrice,
        });

        const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
            width: 300,
            margin: 1,
        });

        // Add QR code
        const qrSize = 60;
        const qrX = (210 - qrSize) / 2;
        const qrY = 145;

        doc.addImage(qrCodeDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

        // QR code label
        doc.setFontSize(10);
        doc.setTextColor(grayColor);
        doc.setFont('helvetica', 'normal');
        doc.text('Vui lòng xuất trình mã QR này tại quầy vé', 105, qrY + qrSize + 8, {
            align: 'center',
        });

        // Divider line
        doc.setDrawColor(200, 200, 200);
        doc.line(20, 220, 190, 220);

        // Terms and conditions
        yPos = 230;
        doc.setFontSize(9);
        doc.setTextColor(grayColor);
        doc.setFont('helvetica', 'bold');
        doc.text('LƯU Ý:', 20, yPos);

        yPos += 6;
        doc.setFont('helvetica', 'normal');
        const terms = [
            '• Vé chỉ có giá trị cho suất chiếu đã ghi trên vé.',
            '• Vui lòng có mặt trước giờ chiếu 15 phút để làm thủ tục vào rạp.',
            '• Không hoàn tiền hoặc đổi vé sau khi mua.',
            '• Vé chỉ được hủy trước giờ chiếu ít nhất 2 tiếng (phí hủy 10%).',
            '• Vé không được chuyển nhượng dưới mọi hình thức.',
        ];

        terms.forEach((term) => {
            doc.text(term, 20, yPos);
            yPos += 5;
        });

        // Footer
        yPos = 275;
        doc.setFontSize(10);
        doc.setTextColor(primaryColor);
        doc.setFont('helvetica', 'bold');
        doc.text('Hotline: 1900 1234', 105, yPos, { align: 'center' });
        yPos += 6;
        doc.text('Email: support@cinemabooking.vn', 105, yPos, { align: 'center' });

        // Save PDF
        const fileName = `Ticket_${booking.bookingCode}_${dayjs().format('YYYYMMDDHHmmss')}.pdf`;
        doc.save(fileName);
    } catch (error) {
        console.error('Error generating PDF:', error);
        throw new Error('Không thể tạo vé PDF');
    }
};
