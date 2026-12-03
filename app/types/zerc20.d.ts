type Zerc20InvoiceState = 'open' | 'paid' | 'confirmed' | 'rejected' | 'expired';

type Zerc20Checkout = {
	open: (url: string, onState?: (state: Zerc20InvoiceState, id: string) => void) => { close: () => void };
};

interface Window {
	zerc20Checkout?: Zerc20Checkout;
}
