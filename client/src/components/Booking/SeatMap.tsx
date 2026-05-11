import { useState, useEffect } from 'react';
import { Tag, Space, Card } from 'antd';
import { CheckOutlined } from '@ant-design/icons';
import { useBookingStore } from '@routes/stores';
import type { Seat } from '../../types';
import './SeatMap.css';

interface SeatMapProps {
    seats: Seat[];
    rows: number;
}

const SeatMap = ({ seats, rows }: SeatMapProps) => {
    const { selectedSeats, toggleSeat, isSeatSelected } = useBookingStore();
    const [seatMap, setSeatMap] = useState<Seat[][]>([]);

    useEffect(() => {
        // Organize seats into rows
        const map: Seat[][] = [];
        for (let i = 0; i < rows; i++) {
            const rowSeats = seats.filter(s => s.row === String.fromCharCode(65 + i));
            map.push(rowSeats.sort((a, b) => a.number - b.number));
        }
        setSeatMap(map);
    }, [seats, rows]);

    const getSeatClass = (seat: Seat) => {
        if (seat.status === 'booked') return 'seat seat-booked';
        if (isSeatSelected(seat.id)) return 'seat seat-selected';

        // Type-based styling
        if (seat.type === 'vip') return 'seat seat-vip';
        if (seat.type === 'couple') return 'seat seat-couple';
        return 'seat seat-available';
    };

    const getSeatLabel = (seat: Seat) => {
        return `${seat.row}${seat.number}`;
    };

    const handleSeatClick = (seat: Seat) => {
        if (seat.status === 'booked') return;
        toggleSeat(seat);
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(price);
    };

    return (
        <div className="seat-map-container">
            {/* Screen */}
            <div className="screen">
                <div className="screen-label">Màn hình</div>
            </div>

            {/* Seat Grid */}
            <div className="seat-grid">
                {seatMap.map((row, rowIndex) => (
                    <div key={rowIndex} className="seat-row">
                        <div className="row-label">{String.fromCharCode(65 + rowIndex)}</div>
                        <div className="seats-container">
                            {row.map((seat) => (
                                <button
                                    key={seat.id}
                                    className={getSeatClass(seat)}
                                    onClick={() => handleSeatClick(seat)}
                                    disabled={seat.status === 'booked'}
                                    title={`${getSeatLabel(seat)} - ${formatPrice(seat.price)}`}
                                >
                                    {isSeatSelected(seat.id) && <CheckOutlined />}
                                    {!isSeatSelected(seat.id) && seat.status !== 'booked' && (
                                        <span className="seat-number">{seat.number}</span>
                                    )}
                                    {seat.status === 'booked' && <span>×</span>}
                                </button>
                            ))}
                        </div>
                        <div className="row-label">{String.fromCharCode(65 + rowIndex)}</div>
                    </div>
                ))}
            </div>

            {/* Legend */}
            <Card
                style={{ marginTop: '24px' }}
                title="Chú thích"
                size="small"
            >
                <Space size={[16, 16]} wrap>
                    <Space>
                        <div className="seat seat-available" style={{ width: '32px', height: '32px', cursor: 'default' }} />
                        <span>Ghế thường ({formatPrice(80000)})</span>
                    </Space>
                    <Space>
                        <div className="seat seat-vip" style={{ width: '32px', height: '32px', cursor: 'default' }} />
                        <span>Ghế VIP ({formatPrice(120000)})</span>
                    </Space>
                    <Space>
                        <div className="seat seat-couple" style={{ width: '32px', height: '32px', cursor: 'default' }} />
                        <span>Ghế đôi ({formatPrice(180000)})</span>
                    </Space>
                    <Space>
                        <div className="seat seat-selected" style={{ width: '32px', height: '32px', cursor: 'default' }}>
                            <CheckOutlined />
                        </div>
                        <span>Ghế đang chọn</span>
                    </Space>
                    <Space>
                        <div className="seat seat-booked" style={{ width: '32px', height: '32px', cursor: 'default' }}>×</div>
                        <span>Ghế đã đặt</span>
                    </Space>
                </Space>
            </Card>

            {/* Selected Seats Summary */}
            {selectedSeats.length > 0 && (
                <Card
                    style={{ marginTop: '16px' }}
                    title={`Đã chọn ${selectedSeats.length} ghế`}
                    size="small"
                >
                    <Space size={[8, 8]} wrap>
                        {selectedSeats.map(seat => (
                            <Tag
                                key={seat.id}
                                color="blue"
                                closable
                                onClose={() => toggleSeat(seat)}
                            >
                                {getSeatLabel(seat)} - {formatPrice(seat.price)}
                            </Tag>
                        ))}
                    </Space>
                </Card>
            )}
        </div>
    );
};

export default SeatMap;
