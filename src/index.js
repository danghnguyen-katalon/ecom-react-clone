import React from "react";
import ReactDOM from "react-dom/client";
import "../node_modules/font-awesome/css/font-awesome.min.css";
import "../node_modules/bootstrap/dist/css/bootstrap.min.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import store from "./redux/store";

import {
	Home,
	Product,
	Products,
	AboutPage,
	ContactPage,
	ContactMessages,
	Cart,
	Login,
	Register,
	Checkout,
	PageNotFound,
} from "./pages";
import {
	PlaygroundHome,
	FormElements,
	ButtonsLinks,
	AlertsFramesWindows,
	DynamicWaits,
	WebTables,
	MouseKeyboard,
	Widgets,
	TrickyLocators,
	ChildWindow,
} from "./pages/playground";
import ScrollToTop from "./components/ScrollToTop";
import { Toaster } from "react-hot-toast";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
	<BrowserRouter>
		<ScrollToTop>
			<Provider store={store}>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/product" element={<Products />} />
					<Route path="/product/:id" element={<Product />} />
					<Route path="/about" element={<AboutPage />} />
					<Route path="/contact" element={<ContactPage />} />
					<Route path="/admin/contact-messages" element={<ContactMessages />} />
					<Route path="/cart" element={<Cart />} />
					<Route path="/login" element={<Login />} />
					<Route path="/register" element={<Register />} />
					<Route path="/checkout" element={<Checkout />} />
					<Route path="/playground" element={<PlaygroundHome />} />
					<Route path="/playground/forms" element={<FormElements />} />
					<Route path="/playground/buttons" element={<ButtonsLinks />} />
					<Route path="/playground/alerts-frames-windows" element={<AlertsFramesWindows />} />
					<Route path="/playground/waits" element={<DynamicWaits />} />
					<Route path="/playground/tables" element={<WebTables />} />
					<Route path="/playground/mouse-keyboard" element={<MouseKeyboard />} />
					<Route path="/playground/widgets" element={<Widgets />} />
					<Route path="/playground/tricky-locators" element={<TrickyLocators />} />
					<Route path="/playground/child-window" element={<ChildWindow />} />
					<Route path="*" element={<PageNotFound />} />
					<Route path="/product/*" element={<PageNotFound />} />
				</Routes>
			</Provider>
		</ScrollToTop>
		<Toaster />
	</BrowserRouter>
);
