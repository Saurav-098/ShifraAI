import axios from 'axios';
import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { ServerUrl } from '../utils/config';

function Billing({ user ,setUser}) {
  const navigate = useNavigate()
  const [paying, setPaying] = useState(false)
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(true)

  const fetchHistory = useCallback(async () => {
    try {
      const res = await axios.get(ServerUrl + "/api/billing/history", { withCredentials: true });
      if (res.data?.success) {
        setHistory(res.data.history || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(()=>{
    if(user && !user.isSetupComplete){
      toast.error(
        "Setup your assistant first"
      );


      navigate("/builder");
      return;
    }
    const load = async () => {
      await fetchHistory();
    };
    load();
  },[fetchHistory, navigate, user])


  const remainingMessages =
    Math.max(
      0,
      (user?.requestLimit || 0) -
      (user?.totalMessages || 0)
    );

  const remainingDays =
    user?.proExpiresAt
      ? Math.max(
        0,
        Math.ceil(
          (
            new Date(
              user.proExpiresAt
            ) - new Date()
          ) /
          (1000 * 60 * 60 * 24)
        )
      )
      : 0;


      const handlePay = async () => {
        if (paying) return;
        setPaying(true);
        try {
          const res = await axios.post(ServerUrl + "/api/billing/order" , {plan: "pro"} , {withCredentials:true})

          const order = res.data.order

          const options ={
            key:import.meta.env.VITE_RAZORPAY_KEY_ID,
            amount:
          order.amount,

        currency:
          order.currency,

        name:
          "Super AI",

        description:
          "Pro Plan",

        order_id:
          order.id,

          handler:async(response)=>{
            try {
              const verifyRes = await axios.post(ServerUrl + "/api/billing/verify" , response , {withCredentials:true})

              if(verifyRes.data.success){
                toast.success("Payment successfully")

                setUser(verifyRes.data.user)
                fetchHistory()
              } else {
                toast.error(verifyRes.data.message || "Payment verification failed")
              }
            } catch (err) {
              toast.error("Payment verification failed")
              console.log(err)
            }
          },
          theme: {
          color: "#7c3aed",
        },
          }



          const razorpay = new window.Razorpay(options)

          razorpay.open()
        } catch (error) {
            toast.error("Payment Failed")

      console.log(error);
        } finally {
          setPaying(false);
        }
      }

  return (
    <div className='min-h-screen bg-[#f7f8fc] px-4 py-10'>

      <div className='max-w-5xl mx-auto'>

        <div className='mb-8'>
          <h2 className='text-3xl font-bold text-[#081028]'>
            Billing & Subscription
          </h2>
          <p className='text-gray-500 mt-1'>  Manage your AI assistant plan and usage.</p>
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6'>


          <div className='bg-white rounded-3xl p-6 border border-gray-100 shadow-sm'>

            <p className='text-sm text-gray-400'>Current Plan</p>
            <h2 className='text-xl font-bold text-[#081028] mt-1 capitalize'>{user?.plan}</h2>
          </div>


          <div className='bg-white rounded-3xl p-6 border border-gray-100 shadow-sm'>

            <p className='text-sm text-gray-400'>Gemini Status</p>
            <h2 className={`text-xl font-bold mt-1 capitalize ${user?.geminiStatus === "active"
              ? "text-emerald-600"
              : user?.geminiStatus === "invalid"
                ? "text-red-500"
                : "text-amber-500"
              }`}>{user?.geminiStatus}</h2>
          </div>

          <div className='bg-white rounded-3xl p-6 border border-gray-100 shadow-sm'>

            <p className='text-sm text-gray-400'>{user?.plan === "free"
              ? "Messages Left"
              : "Plan Expiry"}</p>
            <h2 className='text-xl font-bold text-[#081028] mt-1 capitalize'>{user?.plan === "free"
              ? remainingMessages
              : `${remainingDays} Days`}</h2>
          </div>
        </div>


        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mt-10'>

          {/* free */}

          <div className='bg-white rounded-3xl p-8 border border-gray-100 shadow-sm'>
            <h2 className="text-2xl font-bold text-[#081028]">
              Free Plan
            </h2>

            <h3 className="text-5xl font-bold mt-5 text-[#081028]">
              ₹0
            </h3>

            <ul className="mt-6 space-y-4 text-gray-600">

              <li>200 AI messages</li>
              <li>Voice assistant</li>
              <li>Navigation support</li>
              <li>Basic customization</li>

            </ul>

          </div>
{/* 
         Pro */}
          <div className='rounded-3xl p-8 bg-gradient-to-r from-purple-600 to-emerald-500 text-white shadow-lg'>

            <h2 className="text-2xl font-bold text-[#081028]">
              Pro Plan
            </h2>

            <h3 className="text-5xl font-bold mt-5 text-[#081028]">
              ₹699
            </h3>

            <p className='mt-2 opacity-80'>3 Months Access</p>

            <ul className='mt-6 space-y-4 opacity-90'>

              <li>Unlimited AI messages</li>
              <li>Advanced AI assistant</li>
              <li>Priority performance</li>
              <li>Unlimited navigation</li>
              <li>Premium support</li>
            </ul>


            <button
            onClick={handlePay}

             disabled={paying || user?.plan === "pro"} className={`mt-8 h-14 w-full rounded-2xl font-semibold transition ${user?.plan === "pro"
                  ? "bg-emerald-200 text-black cursor-default"
                  : paying
                    ? "bg-white/80 text-[#081028] cursor-wait"
                    : "bg-white text-[#081028] cursor-pointer"
                }`}>
                  {user?.plan === "pro" ? "Active Plan" : paying ? "Processing..." : "Upgrade Now"}

                </button>




          </div>
        </div>

        <div className='bg-white rounded-3xl p-6 border border-gray-100 shadow-sm mt-10'>
          <h3 className='text-lg font-bold text-[#081028] mb-4'>Payment History</h3>

          {historyLoading ? (
            <p className='text-sm text-gray-400'>Loading payment history...</p>
          ) : history.length === 0 ? (
            <p className='text-sm text-gray-400'>No transactions yet.</p>
          ) : (
            <div className='overflow-x-auto'>
              <table className='w-full text-left text-sm'>
                <thead>
                  <tr className='border-b border-gray-100 text-gray-400'>
                    <th className='py-3 pr-4 font-medium'>Date</th>
                    <th className='py-3 pr-4 font-medium'>Plan</th>
                    <th className='py-3 pr-4 font-medium'>Amount</th>
                    <th className='py-3 pr-4 font-medium'>Order ID</th>
                    <th className='py-3 font-medium'>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item._id} className='border-b border-gray-50 last:border-none'>
                      <td className='py-3 pr-4 text-gray-600'>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                      <td className='py-3 pr-4 capitalize font-medium text-[#081028]'>
                        {item.plan}
                      </td>
                      <td className='py-3 pr-4 text-gray-700'>₹{item.amount}</td>
                      <td className='py-3 pr-4 font-mono text-xs text-gray-400'>
                        {item.orderId}
                      </td>
                      <td className='py-3'>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                          item.status === "paid"
                            ? "bg-emerald-50 text-emerald-600"
                            : item.status === "failed"
                              ? "bg-red-50 text-red-500"
                              : "bg-amber-50 text-amber-600"
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>


      </div>

    </div>
  )
}

export default Billing