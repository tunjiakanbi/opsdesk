import RequestTime from "@/components/RequestTime";
import OrdersScreen from "./OrdersScreen";

// Orders Queue (default route)
export default function OrdersPage() {
  return (
    <RequestTime>
      <OrdersScreen />
    </RequestTime>
  );
}
