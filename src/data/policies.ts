import { PolicyDocument } from '@/types/store';

/**
 * Policy document drafts structured for client review & approval.
 * Do not promise specific refund timelines or fabricate legal terms without client sign-off.
 */
export const POLICIES: PolicyDocument[] = [
  {
    id: 'policy-return-refund',
    type: 'return-refund',
    slug: 'return-refund-policy',
    title: 'Return & Refund Policy',
    subtitle: 'Guidelines for damaged, defective, missing, or incorrect deliveries.',
    clientReviewNote:
      'Draft policy structure provided for store review. Final eligibility windows, inspection steps, and refund timelines must be confirmed and approved by Janaki Ayurvedha Store before public launch.',
    updatedAt: '2026-12-18',
    sections: [
      {
        heading: 'Damaged Products',
        body: 'If your parcel arrives with visible transit damage, broken glass jars, or leaking bottles, please keep the outer packaging intact, capture clear photos or a short unboxing video, and contact Janaki Ayurvedha Store promptly at +91 81291 56167 or via WhatsApp.'
      },
      {
        heading: 'Defective Products',
        body: 'Products exhibiting clear manufacturing defects (such as compromised factory seals upon arrival or packaging defects) are eligible for verification with our store team and manufacturer batch records.'
      },
      {
        heading: 'Missing Products',
        body: 'If an item listed on your invoice is missing from your delivered parcel, please report the discrepancy along with your order reference and parcel photos so our dispatch team can verify packing weights and resolve the issue.'
      },
      {
        heading: 'Incorrect Products Delivered',
        body: 'If you receive a different formulation, brand, or pack size than ordered, keep the item unopened in its original condition and notify us so we can arrange verification and correction.'
      },
      {
        heading: 'Return Request Procedure',
        body: 'To initiate a return review, reach out to our Varkala support desk with your order reference, product name, and supporting photographs. For hygiene and safety of Ayurvedic consumables and topical oils, opened or partially used products cannot normally be accepted unless a manufacturing defect is verified.'
      },
      {
        heading: 'Refund Approval and Processing',
        body: 'Once a returned item or claim is received and inspected by Janaki Ayurvedha Store, approved refunds will be communicated to you and processed back to the original payment method (or mutually confirmed mode) as per client-approved banking schedules.'
      },
      {
        heading: 'Replacement Options',
        body: 'Subject to stock availability at our Varkala dispensary, eligible customers may choose a fresh replacement unit of the same item instead of a refund.'
      },
      {
        heading: 'Return Shipping Responsibility',
        body: 'Where a verified store error, transit damage, or defective item is confirmed, return pickup or shipping support will be coordinated by Janaki Ayurvedha Store. Specific return shipping terms for non-error requests are subject to final store approval.'
      }
    ]
  },
  {
    id: 'policy-cancellation',
    type: 'cancellation',
    slug: 'cancellation-policy',
    title: 'Cancellation Policy',
    subtitle: 'How order cancellations work before and after shipment.',
    clientReviewNote:
      'Draft policy structure provided for store review. Specific cut-off periods and fee conditions should be confirmed by Janaki Ayurvedha Store prior to live checkout launch.',
    updatedAt: '2026-12-18',
    sections: [
      {
        heading: 'Cancellation Before Shipment',
        body: 'Customers may request an order cancellation prior to dispatch from our Varkala store. Once confirmed before handover to the courier partner, the order will be halted without dispatch.'
      },
      {
        heading: 'Cancellation After Shipment',
        body: 'Once an order has been packed and handed over to our delivery partner, it generally cannot be cancelled mid-transit. Please contact our support desk to check available options or coordinate return review upon delivery.'
      },
      {
        heading: 'Partial Cancellation',
        body: 'If you wish to cancel one or more items from a multi-item order prior to dispatch, please contact us immediately with your order reference. Availability of partial cancellation depends on whether the order has already entered final packing.'
      },
      {
        heading: 'How to Request Cancellation',
        body: 'To request a cancellation, call +91 81291 56167 or message us on WhatsApp with your order reference number and customer phone number as early as possible.'
      },
      {
        heading: 'Refund Processing Information',
        body: 'For eligible prepaid orders cancelled prior to shipment, refund initiation will be confirmed by our team and credited to the original payment source according to payment gateway and banking settlement timelines approved by the store.'
      }
    ]
  },
  {
    id: 'policy-shipping',
    type: 'shipping',
    slug: 'shipping-policy',
    title: 'Shipping Policy',
    subtitle: 'Dispatch workflow, delivery coverage, tracking, and handling notes.',
    clientReviewNote:
      'Draft policy structure provided for store review. Exact dispatch SLAs, courier partners, and regional shipping rate slabs must be confirmed by Janaki Ayurvedha Store.',
    updatedAt: '2026-12-18',
    sections: [
      {
        heading: 'Order Processing',
        body: 'Orders placed with Janaki Ayurvedha Store are verified for batch freshness and packed securely at our Varkala, Kerala dispensary, with protective cushioning for glass bottles and jars.'
      },
      {
        heading: 'Shipping Methods',
        body: 'We support reliable regional and pan-India courier partners as well as direct counter pickup at our Varkala store. Available delivery options will be displayed cleanly at checkout.'
      },
      {
        heading: 'Delivery Estimates',
        body: 'Estimated transit times depend on your destination pincode within Kerala or across India and will be communicated alongside dispatch confirmation once courier partners are finalized.'
      },
      {
        heading: 'Tracking Information',
        body: 'Once your order is dispatched, tracking details and courier updates will be shared via your contact email, WhatsApp, or customer account order history.'
      },
      {
        heading: 'Shipping Charges',
        body: 'Applicable delivery charges (and any free-shipping thresholds) are calculated transparently in the shopping bag and checkout summary before payment confirmation.'
      },
      {
        heading: 'Delays and Exceptions',
        body: 'Unforeseen weather events, regional holidays, transport strikes, or remote-area courier restrictions may occasionally affect transit schedules. Our support desk will assist promptly whenever a parcel requires follow-up.'
      }
    ]
  }
];
