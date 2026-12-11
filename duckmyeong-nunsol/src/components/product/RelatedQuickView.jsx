import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Button, Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import ImagePlaceholder from '../common/ImagePlaceholder'
import ProductName from '../common/ProductName'
import QuantityStepper from '../common/QuantityStepper'
import ProductImageZoom from './ProductImageZoom'
import useShop from '../../hooks/useShop'
import { toCartProduct } from '../../utils/relatedProduct'

const InfoRow = ({ label, children }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', minHeight: 40, borderBottom: '1px solid #E5E7EB', fontSize: '0.875rem' }}>
    <Box component="span" sx={{ width: 72, flexShrink: 0, color: 'text.secondary', fontWeight: 700 }}>
      {label}
    </Box>
    {children}
  </Box>
)

// 관련 상품 자세히보기 창: 상세 페이지가 따로 없는 관련 상품을 크게 보고 수량을 골라 바로 담음
const QuickViewContent = ({ product, brand, onClose }) => {
  const [quantity, setQuantity] = useState(1)
  const { addToCart, addToQuote, notify } = useShop()
  const navigate = useNavigate()
  const cartProduct = toCartProduct(product, brand)

  const handleAddToCart = () => {
    addToCart(cartProduct, quantity)
    onClose()
  }

  const handleQuote = () => {
    addToQuote(cartProduct, quantity)
    notify('견적 목록에 담았어요', 'success')
    onClose()
    navigate('/quote')
  }

  return (
    <DialogContent sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3 }}>
      <Box sx={{ aspectRatio: '1 / 1', border: '1px solid #E5E7EB', borderRadius: 1, overflow: 'hidden' }}>
        {product.image ? (
          <ProductImageZoom src={product.image} alt={product.name} zoom={product.imageZoom} />
        ) : (
          <ImagePlaceholder label="상품 이미지" sx={{ height: '100%' }} />
        )}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <InfoRow label="코드">{product.code}</InfoRow>
        <InfoRow label="브랜드">{brand}</InfoRow>
        <InfoRow label="납기">{product.delivery}</InfoRow>
        <InfoRow label="규격">{product.size}</InfoRow>
        <InfoRow label="가격">
          <Box component="strong" sx={{ color: 'primary.main', fontSize: '1rem' }}>
            {product.price.toLocaleString()}원
          </Box>
        </InfoRow>
        <InfoRow label="수량">
          <QuantityStepper value={quantity} name={product.name} onChange={setQuantity} />
        </InfoRow>
        <InfoRow label="합계">
          <Box component="strong" aria-live="polite">
            {(product.price * quantity).toLocaleString()}원
          </Box>
        </InfoRow>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mt: 'auto', pt: 2 }}>
          <Button variant="outlined" color="inherit" startIcon={<DescriptionOutlinedIcon />} onClick={handleQuote} sx={{ height: 44, borderColor: '#9CA3AF' }}>
            견적 요청
          </Button>
          <Button variant="contained" startIcon={<ShoppingCartOutlinedIcon />} onClick={handleAddToCart} sx={{ height: 44, fontWeight: 700 }}>
            장바구니 담기
          </Button>
        </Box>
      </Box>
    </DialogContent>
  )
}

// product가 있으면 열림, null이면 닫힘
const RelatedQuickView = ({ product, brand, onClose }) => {
  return (
    <Dialog open={Boolean(product)} onClose={onClose} fullWidth maxWidth="md" aria-labelledby="quick-view-title">
      {product && (
        <>
          <DialogTitle id="quick-view-title" sx={{ pr: 6, fontSize: '1.0625rem', fontWeight: 700, wordBreak: 'keep-all' }}>
            <ProductName name={product.name} />
            <IconButton aria-label="닫기" onClick={onClose} sx={{ position: 'absolute', top: 10, right: 10 }}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          {/* key: 다른 상품을 열면 수량을 1부터 다시 시작 */}
          <QuickViewContent key={product.id} product={product} brand={brand} onClose={onClose} />
        </>
      )}
    </Dialog>
  )
}

export default RelatedQuickView
