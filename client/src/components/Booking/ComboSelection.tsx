import { useState } from 'react';
import { Card, InputNumber, Button, Typography, Row, Col, Divider, Image } from 'antd';
import { PlusOutlined, MinusOutlined } from '@ant-design/icons';
import { formatCurrency } from '@utils';
import './ComboSelection.css';

const { Title, Text } = Typography;

interface Combo {
    id: number;
    name: string;
    description: string;
    price: number;
    image: string;
    items: string[];
}

interface ComboSelectionProps {
    onComboChange: (combos: { combo: Combo; quantity: number }[]) => void;
}

const combos: Combo[] = [
    {
        id: 1,
        name: 'Combo 1 người',
        description: '1 bắp rang bơ lớn + 1 nước ngọt lớn',
        price: 85000,
        image: 'https://via.placeholder.com/150',
        items: ['1 Bắp rang bơ (L)', '1 Nước ngọt (L)'],
    },
    {
        id: 2,
        name: 'Combo 2 người',
        description: '2 bắp rang bơ lớn + 2 nước ngọt lớn',
        price: 150000,
        image: 'https://via.placeholder.com/150',
        items: ['2 Bắp rang bơ (L)', '2 Nước ngọt (L)'],
    },
    {
        id: 3,
        name: 'Combo gia đình',
        description: '4 bắp rang bơ lớn + 4 nước ngọt lớn + 2 hot dog',
        price: 280000,
        image: 'https://via.placeholder.com/150',
        items: ['4 Bắp rang bơ (L)', '4 Nước ngọt (L)', '2 Hot dog'],
    },
    {
        id: 4,
        name: 'Combo Sweet',
        description: '1 bắp caramel + 1 nước cam ép',
        price: 95000,
        image: 'https://via.placeholder.com/150',
        items: ['1 Bắp caramel (L)', '1 Nước cam ép (L)'],
    },
];

export const ComboSelection = ({ onComboChange }: ComboSelectionProps) => {
    const [selectedCombos, setSelectedCombos] = useState<Map<number, number>>(new Map());

    const handleQuantityChange = (comboId: number, quantity: number) => {
        const newSelected = new Map(selectedCombos);
        if (quantity === 0) {
            newSelected.delete(comboId);
        } else {
            newSelected.set(comboId, quantity);
        }
        setSelectedCombos(newSelected);

        // Convert to array for parent component
        const combosArray = Array.from(newSelected.entries()).map(([id, qty]) => ({
            combo: combos.find(c => c.id === id)!,
            quantity: qty,
        }));
        onComboChange(combosArray);
    };

    const getTotalPrice = () => {
        let total = 0;
        selectedCombos.forEach((quantity, comboId) => {
            const combo = combos.find(c => c.id === comboId);
            if (combo) {
                total += combo.price * quantity;
            }
        });
        return total;
    };

    return (
        <div className="combo-selection">
            <Title level={4}>Chọn Combo Đồ Ăn & Nước Uống</Title>
            <Text type="secondary">Thêm combo để có trải nghiệm xem phim tuyệt vời hơn!</Text>

            <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
                {combos.map(combo => (
                    <Col xs={24} sm={12} md={6} key={combo.id}>
                        <Card
                            hoverable
                            className={`combo-card ${selectedCombos.has(combo.id) ? 'selected' : ''}`}
                            cover={
                                <Image
                                    alt={combo.name}
                                    src={combo.image}
                                    preview={false}
                                    height={150}
                                    style={{ objectFit: 'cover' }}
                                />
                            }
                        >
                            <div className="combo-info">
                                <Title level={5}>{combo.name}</Title>
                                <Text type="secondary" className="combo-description">
                                    {combo.description}
                                </Text>
                                <ul className="combo-items">
                                    {combo.items.map((item, idx) => (
                                        <li key={idx}>{item}</li>
                                    ))}
                                </ul>
                                <div className="combo-price">{formatCurrency(combo.price)}</div>
                            </div>

                            <div className="combo-actions">
                                {selectedCombos.has(combo.id) ? (
                                    <div className="quantity-control">
                                        <Button
                                            icon={<MinusOutlined />}
                                            size="small"
                                            onClick={() =>
                                                handleQuantityChange(combo.id, (selectedCombos.get(combo.id) || 1) - 1)
                                            }
                                        />
                                        <InputNumber
                                            min={0}
                                            max={10}
                                            value={selectedCombos.get(combo.id) || 0}
                                            onChange={(value) => handleQuantityChange(combo.id, value || 0)}
                                            style={{ width: 60, textAlign: 'center' }}
                                        />
                                        <Button
                                            icon={<PlusOutlined />}
                                            size="small"
                                            onClick={() =>
                                                handleQuantityChange(combo.id, (selectedCombos.get(combo.id) || 0) + 1)
                                            }
                                        />
                                    </div>
                                ) : (
                                    <Button
                                        type="primary"
                                        block
                                        onClick={() => handleQuantityChange(combo.id, 1)}
                                    >
                                        Thêm
                                    </Button>
                                )}
                            </div>
                        </Card>
                    </Col>
                ))}
            </Row>

            {selectedCombos.size > 0 && (
                <>
                    <Divider />
                    <div className="combo-summary">
                        <Text strong>Tổng tiền combo:</Text>
                        <Text strong className="combo-total">
                            {formatCurrency(getTotalPrice())}
                        </Text>
                    </div>
                </>
            )}
        </div>
    );
};
