export const interviewQuestions = [
  {
    id: "dhcp-apipa",
    category: "Troubleshooting",
    experience: "0-2 years",
    question:
      "A user connects to the office network but receives a 169.254.x.x address. How would you troubleshoot it?",
    answer:
      "That is an APIPA address, which usually means the client did not receive a DHCP lease. I would check the link and VLAN first, then verify the DHCP scope, relay path, server reachability, and whether the client is sending DHCP requests.",
    scenario:
      "Several users on one floor report no network access after a switch change, while users on other floors are unaffected.",
    steps: [
      "Check the client address, mask, gateway, and lease state; renew the lease if appropriate.",
      "Confirm the switch port is up and assigned to the expected access VLAN.",
      "Check whether the affected VLAN reaches the DHCP server or its configured relay.",
      "Compare a working port on the same VLAN and review recent configuration changes.",
    ],
    commands: [
      { command: "ipconfig /all", purpose: "Windows: inspect address, gateway, DNS, and DHCP lease details." },
      { command: "show interfaces Gi1/0/10 switchport", purpose: "Verify the switch port's access mode and VLAN." },
      { command: "show ip dhcp binding", purpose: "Check active leases on a Cisco IOS DHCP server." },
      { command: "show running-config interface Gi1/0/10", purpose: "Review the affected port configuration." },
    ],
  },
  {
    id: "cannot-reach-gateway",
    category: "Troubleshooting",
    experience: "0-2 years",
    question:
      "A workstation has a valid IP address but cannot ping its default gateway. What do you check first?",
    answer:
      "I would verify that the address and mask place the workstation in the expected subnet, then check physical link, access VLAN, gateway address, and ARP resolution. I would compare another client on the same segment before changing anything.",
    scenario:
      "One workstation cannot reach its gateway, but a nearby workstation on the same switch can.",
    steps: [
      "Check the client IP, subnet mask, and configured default gateway.",
      "Confirm link state, cabling, and that the client is in the correct VLAN.",
      "Inspect the ARP table to see whether the gateway MAC address resolves.",
      "Compare the port configuration and switch MAC table with a known-good port.",
    ],
    commands: [
      { command: "ipconfig /all", purpose: "Windows: verify IP parameters and default gateway." },
      { command: "arp -a", purpose: "Check whether the gateway IP has a resolved MAC address." },
      { command: "show mac address-table interface Gi1/0/10", purpose: "Confirm the switch learns the client on the expected port and VLAN." },
      { command: "show interfaces Gi1/0/10", purpose: "Review port status and input/output errors." },
    ],
  },
  {
    id: "access-port-vlan",
    category: "Switching",
    experience: "0-2 years",
    question:
      "A new employee is connected to a switch port but lands in the wrong network. How do you investigate?",
    answer:
      "I would confirm the endpoint's intended VLAN from the network design or service request, then verify the port's operational mode and access VLAN. I would also check whether voice VLAN, port security, or an upstream trunk is affecting the observed behavior.",
    scenario:
      "A desk move was completed, but the employee receives an address from the guest subnet.",
    steps: [
      "Confirm the endpoint is connected to the expected switch and port.",
      "Inspect the port mode, access VLAN, voice VLAN, and any port-security state.",
      "Verify the intended VLAN exists and is active on the switch.",
      "Check the client's DHCP lease after correcting configuration through change control.",
    ],
    commands: [
      { command: "show interfaces Gi1/0/10 switchport", purpose: "Display access and voice VLAN assignments." },
      { command: "show vlan brief", purpose: "Verify VLAN existence and active ports." },
      { command: "show port-security interface Gi1/0/10", purpose: "Check for port-security restrictions." },
    ],
  },
  {
    id: "osi-troubleshooting",
    category: "Fundamentals",
    experience: "0-2 years",
    question:
      "How do you use the OSI model to troubleshoot a user who cannot open an internal application?",
    answer:
      "I use the model to structure checks rather than as a rigid checklist. I start with link and interface health, verify IP configuration and routing, test name resolution and reachability, then inspect transport ports, security policy, and the application itself.",
    scenario:
      "The user reports that a browser-based application stopped loading, but email still works.",
    steps: [
      "Clarify the scope, exact error, affected user/device, and when it started.",
      "Check Layer 1/2 link state and whether the endpoint has valid Layer 3 settings.",
      "Test name resolution, gateway reachability, and the application host path.",
      "Check the required TCP port, firewall/ACL policy, and server health with the application team.",
    ],
    commands: [
      { command: "ping <destination>", purpose: "Test basic IP reachability where ICMP is permitted." },
      { command: "tracert <destination>", purpose: "Windows: identify where a routed path stops responding." },
      { command: "nslookup <hostname>", purpose: "Check DNS resolution for the application name." },
      { command: "Test-NetConnection <hostname> -Port 443", purpose: "Windows PowerShell: test TCP reachability to HTTPS." },
    ],
  },
  {
    id: "dns-vs-connectivity",
    category: "Services",
    experience: "0-2 years",
    question:
      "A user can reach a server by IP address but not by its hostname. What does that suggest?",
    answer:
      "It suggests a name-resolution problem, though I would verify that both tests target the same service and path. I would check the client DNS server, query the record directly, compare with a working client, and verify the record and DNS forwarding path.",
    scenario:
      "An internal portal opens when users enter its IP address but fails using the normal URL.",
    steps: [
      "Check the hostname spelling and whether the issue affects one user or many.",
      "Inspect the client's DNS server settings and query the fully qualified name.",
      "Compare the returned address with the expected service address.",
      "Check resolver reachability, zones, forwarders, and recent DNS changes.",
    ],
    commands: [
      { command: "nslookup portal.example.internal", purpose: "Query the configured DNS resolver for the portal record." },
      { command: "ipconfig /all", purpose: "Windows: inspect DNS server and suffix settings." },
      { command: "ipconfig /flushdns", purpose: "Clear the local Windows DNS cache after confirming stale cached data is the issue." },
    ],
  },
  {
    id: "wifi-connected-no-internet",
    category: "Wireless",
    experience: "0-2 years",
    question:
      "A laptop says it is connected to Wi-Fi but cannot access the internet. How do you isolate the problem?",
    answer:
      "Association alone does not confirm that DHCP, gateway, DNS, or upstream routing is working. I would identify whether the issue is one client, one access point, one SSID, or the whole site, then test each stage from client address assignment through the WAN.",
    scenario:
      "A user can see the corporate SSID and connect, but web pages time out after an access point reboot.",
    steps: [
      "Check the client's association, signal quality, IP address, gateway, and DNS settings.",
      "Test the gateway by IP, then test DNS and a known approved destination.",
      "Compare another client on the same SSID and a wired client in the same VLAN.",
      "Review AP/controller status, DHCP reachability, VLAN mapping, and upstream service health.",
    ],
    commands: [
      { command: "ipconfig /all", purpose: "Windows: verify the wireless interface's IP configuration." },
      { command: "netsh wlan show interfaces", purpose: "Windows: inspect SSID, signal, radio, and connection state." },
      { command: "show wireless client summary", purpose: "On supported Catalyst controllers, review associated wireless clients." },
      { command: "show ap summary", purpose: "On supported Cisco controllers, verify access point join state." },
    ],
  },
  {
    id: "interface-errors",
    category: "Troubleshooting",
    experience: "0-2 years",
    question:
      "A switch port shows increasing CRC and input errors. What are likely causes and how do you proceed?",
    answer:
      "CRC errors commonly point to a physical-layer issue such as a damaged cable, bad termination, interference, or a failing interface. I would check whether counters are increasing, inspect both ends and the cable path, then test with a known-good cable or port under an approved maintenance process.",
    scenario:
      "A user reports intermittent video-call drops, and the connected switch port has rising CRC errors.",
    steps: [
      "Record current counters and recheck after a short observation interval.",
      "Inspect cable seating, patch-panel path, transceiver type, and interface status.",
      "Check both sides for speed/duplex mismatch and correlate timestamps with the user's symptoms.",
      "Replace or move one component at a time, then confirm counters stop increasing.",
    ],
    commands: [
      { command: "show interfaces Gi1/0/10", purpose: "Review CRC, input errors, drops, speed, and duplex." },
      { command: "show interfaces counters errors", purpose: "Compare error counters across switch ports." },
      { command: "show logging", purpose: "Check for link flaps or interface events." },
    ],
  },
  {
    id: "switch-port-err-disabled",
    category: "Switching",
    experience: "0-2 years",
    question:
      "A user's switch port is err-disabled after connecting a device. How do you find the cause before restoring it?",
    answer:
      "Err-disabled is a protective state triggered by a condition such as a port-security violation, BPDU Guard, link-flap detection, or another configured safeguard. I would identify the triggering feature and address the cause before following the approved recovery procedure; simply bouncing the port can hide a recurring issue.",
    scenario:
      "After a desk move, a user connects a small unmanaged switch and the access port is disabled.",
    steps: [
      "Confirm the port state and capture the related log messages and timestamps.",
      "Determine which protection feature triggered the shutdown.",
      "Check the connected device and cabling against the site's endpoint policy.",
      "Correct the cause, restore the port through the approved procedure, and monitor for another event.",
    ],
    commands: [
      { command: "show interfaces status err-disabled", purpose: "List ports currently in the err-disabled state." },
      { command: "show logging", purpose: "Identify the reported err-disable cause and event time." },
      { command: "show port-security interface Gi1/0/10", purpose: "Check for a port-security violation on the affected interface." },
      { command: "show errdisable recovery", purpose: "Review configured automatic recovery causes and timers." },
    ],
  },
  {
    id: "trunk-vlan-missing",
    category: "Switching",
    experience: "2-4 years",
    question:
      "A VLAN works on one switch but not across an inter-switch link. What do you check?",
    answer:
      "I would verify that both ends of the link are operational trunks, that the VLAN exists and is allowed across every trunk in the path, and that native VLAN settings match. I would also check spanning-tree state and whether pruning or an allowed-VLAN list excludes the VLAN.",
    scenario:
      "After a new VLAN is added, local hosts communicate but hosts connected to the next access switch cannot.",
    steps: [
      "Confirm the VLAN is created and active on both switches.",
      "Inspect trunk status, allowed VLANs, native VLAN, and trunk encapsulation where configurable.",
      "Check spanning-tree forwarding state for that VLAN on each link.",
      "Validate end-to-end MAC learning and gateway reachability after an approved correction.",
    ],
    commands: [
      { command: "show interfaces trunk", purpose: "Review operational trunks and allowed/active VLANs." },
      { command: "show vlan brief", purpose: "Check VLAN existence and local status." },
      { command: "show spanning-tree vlan 20", purpose: "Inspect port roles and forwarding state for the VLAN." },
      { command: "show interfaces Gi1/0/48 switchport", purpose: "Compare trunk mode and native VLAN on the uplink." },
    ],
  },
  {
    id: "ospf-neighbor-not-full",
    category: "Routing",
    experience: "2-4 years",
    question:
      "Two routers are connected, but their OSPF neighbor relationship does not reach Full. What do you verify?",
    answer:
      "I would check the neighbor state and confirm both interfaces are up, in the same subnet and area, and use compatible hello/dead timers, authentication, MTU, and network type. On broadcast segments I would account for DR/BDR behavior, where DROther routers may be 2-Way with each other.",
    scenario:
      "A new routed link is up/up, but the routing table never learns the remote site's prefixes.",
    steps: [
      "Identify the exact neighbor state and check whether Hellos are received.",
      "Compare area, subnet, timers, authentication, MTU, and network type at both ends.",
      "Verify the interface is included in OSPF and is not passive.",
      "After any change, confirm adjacency stability and expected routes without clearing the process unnecessarily.",
    ],
    commands: [
      { command: "show ip ospf neighbor", purpose: "Inspect neighbor state, router ID, and interface." },
      { command: "show ip ospf interface Gi0/0", purpose: "Review area, timers, network type, and interface state." },
      { command: "show ip protocols", purpose: "Check OSPF process settings and advertised networks." },
      { command: "show ip route ospf", purpose: "Verify routes learned from OSPF." },
    ],
  },
  {
    id: "etherchannel-not-bundling",
    category: "Switching",
    experience: "2-4 years",
    question:
      "An EtherChannel has one active member and another link is suspended or individual. How do you troubleshoot it?",
    answer:
      "I would compare channel protocol and mode, then verify that all member links have compatible speed, duplex, trunk/access mode, VLAN settings, and Layer 2 or Layer 3 configuration. The bundle should be changed consistently at both ends and validated before traffic is moved.",
    scenario:
      "A new uplink was added to an LACP bundle, but the switch reports that the new member is not bundled.",
    steps: [
      "Check the port-channel state and the reason each member is not bundled.",
      "Compare LACP/PAgP mode and configuration at both ends.",
      "Verify all member ports share the required operational parameters.",
      "Correct the mismatch under change control and confirm the channel is stable on both switches.",
    ],
    commands: [
      { command: "show etherchannel summary", purpose: "Check bundle state and member flags." },
      { command: "show lacp neighbor", purpose: "Verify LACP partner information." },
      { command: "show interfaces port-channel 1", purpose: "Inspect logical interface status and counters." },
      { command: "show running-config interface Gi1/0/47", purpose: "Compare a member's configuration with the bundle." },
    ],
  },
  {
    id: "slow-application",
    category: "Operations",
    experience: "2-4 years",
    question:
      "Users report that a business application is slow, but it is not completely down. How do you approach it?",
    answer:
      "I would define the affected users, locations, application functions, and time window, then compare latency, loss, and throughput against a baseline. I would isolate whether the bottleneck is on the client LAN, WAN, security path, or server side instead of assuming that bandwidth alone is the cause.",
    scenario:
      "Video and voice work normally, but file transfers to one data center are slow during the afternoon.",
    steps: [
      "Establish scope and collect timestamps, source/destination, and representative tests.",
      "Check interface utilization, errors, drops, queueing, and path latency at the affected time.",
      "Compare the route and tests from an unaffected site or network segment.",
      "Correlate with WAN, firewall, server, and scheduled-job telemetry before recommending a change.",
    ],
    commands: [
      { command: "show interfaces", purpose: "Review utilization, errors, drops, and queue information." },
      { command: "show policy-map interface", purpose: "Inspect QoS class counters and drops where QoS is applied." },
      { command: "traceroute <destination>", purpose: "Compare the routed path and hop response times." },
      { command: "ping <destination>", purpose: "Measure basic reachability and loss; interpret ICMP cautiously." },
    ],
  },
  {
    id: "dhcp-relay",
    category: "Services",
    experience: "2-4 years",
    question:
      "Clients in a remote VLAN cannot get DHCP leases, while clients in the server VLAN are fine. What is your next check?",
    answer:
      "Because DHCP discovery is broadcast and routers do not forward broadcasts by default, I would check the SVI or router interface for the correct DHCP relay/helper configuration. Then I would verify routing to the server, scope availability, and any ACL or firewall policy that could block DHCP relay traffic.",
    scenario:
      "A new branch VLAN was added, but clients keep self-assigning addresses even though the central DHCP server is healthy.",
    steps: [
      "Confirm the client VLAN interface is up and has the correct gateway address.",
      "Verify the relay points to the intended DHCP server and is applied to the client-facing Layer 3 interface.",
      "Check reachability and return routing between relay and server.",
      "Review scope, exclusions, leases, and UDP 67/68 policy; confirm a DORA exchange after correction.",
    ],
    commands: [
      { command: "show running-config interface Vlan20", purpose: "Check the SVI and helper configuration." },
      { command: "show ip interface Vlan20", purpose: "Verify interface state and helper addresses." },
      { command: "show ip dhcp binding", purpose: "Inspect leases on a Cisco IOS DHCP server." },
      { command: "show ip route <dhcp-server-ip>", purpose: "Confirm a route exists to the DHCP server." },
    ],
  },
  {
    id: "acl-blocking-application",
    category: "Security",
    experience: "2-4 years",
    question:
      "A user can ping an application server but cannot connect to its service. How do you determine whether an ACL is involved?",
    answer:
      "Ping only proves that ICMP is permitted; it does not prove that the application's TCP or UDP port is reachable. I would identify the required protocol and port, inspect ACL direction and order, check match counters and firewall logs, and compare with a working source before proposing a narrowly scoped policy change.",
    scenario:
      "A new application deployment works from the server VLAN but fails for users in one client subnet.",
    steps: [
      "Confirm the application destination, protocol, port, and source subnet with the service owner.",
      "Trace the routed path and identify every ACL or firewall in that direction.",
      "Review rule order, implicit deny, counters, and logs for the test flow.",
      "Request a least-privilege change and test both the allowed flow and unrelated traffic.",
    ],
    commands: [
      { command: "show access-lists", purpose: "Review ACL entries and match counters on Cisco IOS." },
      { command: "show ip interface", purpose: "Identify ACLs applied inbound or outbound on interfaces." },
      { command: "Test-NetConnection <server> -Port 443", purpose: "Windows PowerShell: test the target TCP port." },
      { command: "show logging", purpose: "Review available deny or firewall-related messages." },
    ],
  },
  {
    id: "nat-no-translations",
    category: "Services",
    experience: "2-4 years",
    question:
      "Inside users can reach internal networks but not the internet, and the NAT translation table is empty. What do you check?",
    answer:
      "I would verify inside/outside interface roles, the NAT match ACL or route-map, pool availability or overload configuration, and the routing path to the outside. I would generate a controlled test flow and inspect translations and counters rather than changing NAT rules blindly.",
    scenario:
      "After a firewall or router cutover, users can reach internal services but outbound sessions fail.",
    steps: [
      "Confirm the client has a correct gateway and the edge has a default route.",
      "Check that traffic enters an inside interface and exits an outside interface.",
      "Verify the NAT rule matches the source subnet and the pool or PAT interface is available.",
      "Inspect translation and hit counters during an authorized test, then check return routing and upstream policy.",
    ],
    commands: [
      { command: "show ip nat translations", purpose: "Review active translations after generating a test flow." },
      { command: "show ip nat statistics", purpose: "Check NAT hits, misses, interfaces, and pool usage." },
      { command: "show ip route 0.0.0.0", purpose: "Verify the edge has an installed default route." },
      { command: "show access-lists", purpose: "Confirm the NAT match ACL covers the intended inside subnet." },
    ],
  },
  {
    id: "stp-topology-change",
    category: "Switching",
    experience: "2-4 years",
    question:
      "Users experience brief outages and spanning-tree logs show repeated topology changes. What do you investigate?",
    answer:
      "I would identify which VLANs and ports report changes, then look for flapping links, unstable edge ports, loops, or an unexpected root bridge change. I would confirm the intended root placement and edge safeguards, while avoiding broad STP changes that could disrupt a working topology.",
    scenario:
      "A recently connected unmanaged switch causes intermittent MAC movement and brief network interruptions.",
    steps: [
      "Correlate topology-change timestamps with link events and MAC moves.",
      "Find the interface generating changes and verify whether it is an access or inter-switch link.",
      "Check root bridge, port roles, and whether edge protections are correctly applied.",
      "Remove or correct the offending connection through the site process, then monitor stability.",
    ],
    commands: [
      { command: "show spanning-tree detail", purpose: "Review topology-change counts, times, and source ports." },
      { command: "show spanning-tree root", purpose: "Verify the root bridge for active VLANs." },
      { command: "show logging", purpose: "Correlate STP changes with link or interface events." },
      { command: "show mac address-table dynamic", purpose: "Compare learned MAC addresses and check which port currently learns the endpoint." },
    ],
  },
  {
    id: "production-outage-triage",
    category: "Incident Response",
    experience: "4-6 years",
    question:
      "A critical site reports a broad network outage. What are your first actions?",
    answer:
      "I would establish impact and ownership, communicate through the incident process, and determine whether the failure is localized or shared. I would compare current state with the last known good state, inspect monitoring and recent changes, and prioritize safe restoration or rollback over speculative configuration changes.",
    scenario:
      "Several departments at one site lose access to applications shortly after a planned core switch change.",
    steps: [
      "Open or join the incident bridge, identify impact, and assign clear technical and communication roles.",
      "Check device, link, routing, power, and service health to find the common failure boundary.",
      "Correlate with the change timeline and determine whether the change is reversible and approved for rollback.",
      "Restore service with the lowest-risk action, validate key paths, and keep stakeholders updated.",
      "Capture evidence and timeline for a follow-up root-cause review.",
    ],
    commands: [
      { command: "show logging", purpose: "Review recent device events and configuration-related failures." },
      { command: "show interfaces status", purpose: "Check broad port and link state." },
      { command: "show ip route summary", purpose: "Look for routing-table or adjacency changes." },
      { command: "show redundancy", purpose: "Check supervisor or gateway redundancy state where supported." },
    ],
  },
  {
    id: "unexpected-route-selection",
    category: "Routing",
    experience: "4-6 years",
    question:
      "The router uses a path you did not expect even though another route has a lower metric. How do you explain and diagnose it?",
    answer:
      "First, longest-prefix match selects the most specific route for the destination. For the same prefix, administrative distance chooses between route sources, and the protocol metric compares paths within a routing source. I would inspect the exact destination lookup and all candidate routes before changing preferences.",
    scenario:
      "Traffic to a branch subnet exits through a backup WAN even though the primary OSPF path appears to have a lower cost.",
    steps: [
      "Check the exact destination and perform a route lookup, not just a general table scan.",
      "Compare prefix length, route source, administrative distance, metric, and next-hop resolution.",
      "Inspect policy routing, VRFs, tracking, and recursive next-hop reachability.",
      "Validate the intended forwarding path and failover behavior in a controlled test.",
    ],
    commands: [
      { command: "show ip route <destination>", purpose: "Find the selected route for the exact destination." },
      { command: "show ip cef <destination>", purpose: "Inspect the forwarding entry where CEF is enabled." },
      { command: "show ip policy", purpose: "Check for policy-based routing on supported IOS platforms." },
      { command: "show track", purpose: "Review tracking objects that may influence route installation." },
    ],
  },
  {
    id: "wan-loss-latency",
    category: "WAN",
    experience: "4-6 years",
    question:
      "A branch reports packet loss and high latency to the data center, but local services are fine. How do you narrow it down?",
    answer:
      "I would compare measurements from both ends and distinguish loss on the access LAN, carrier circuit, tunnel, or destination. I would review interface errors and utilization, tunnel health, routing changes, QoS drops, and provider measurements, then escalate with timestamps and evidence rather than a single ping result.",
    scenario:
      "Users at one branch report voice quality issues and slow access to a centralized application during peak hours.",
    steps: [
      "Confirm affected destinations, times, traffic classes, and whether all users or only one VLAN are affected.",
      "Measure latency and loss to the local gateway, WAN peer, tunnel endpoint, and application separately.",
      "Inspect circuit utilization, interface errors, queue drops, tunnel counters, and route changes.",
      "Compare with provider and application telemetry, then apply an approved QoS or circuit action if evidence supports it.",
    ],
    commands: [
      { command: "show interfaces <wan-interface>", purpose: "Review errors, drops, bandwidth, and interface state." },
      { command: "show policy-map interface <wan-interface>", purpose: "Inspect QoS class drops and offered rates." },
      { command: "show crypto ipsec sa", purpose: "Review IPsec packet and encapsulation counters where used." },
      { command: "traceroute <data-center-host>", purpose: "Compare the path toward the affected destination." },
    ],
  },
  {
    id: "ipsec-tunnel-no-traffic",
    category: "WAN",
    experience: "4-6 years",
    question:
      "A site-to-site VPN reports an established tunnel, but users cannot pass traffic through it. What do you verify?",
    answer:
      "A control-plane or IKE session being up does not guarantee that data-plane traffic matches the encryption policy or has a valid route. I would check interesting traffic selectors, local and remote subnets, routing, NAT exemption, security policy, and IPsec packet counters on both peers.",
    scenario:
      "A new subnet was added at one site, but only the original subnets can communicate across the VPN.",
    steps: [
      "Confirm the affected source/destination pair and whether the tunnel is IKE-up and IPsec-up.",
      "Compare traffic selectors or crypto ACLs and route entries on both endpoints.",
      "Check NAT exemption, firewall policy, and return routing for the new subnet.",
      "Generate an authorized test flow and compare encrypt/decrypt counters at both ends.",
    ],
    commands: [
      { command: "show crypto ikev2 sa", purpose: "Check IKEv2 peer and session state on supported IOS/IOS XE." },
      { command: "show crypto ipsec sa", purpose: "Compare encapsulation and decapsulation counters." },
      { command: "show ip route <remote-subnet>", purpose: "Verify the route to the remote protected subnet." },
      { command: "show access-lists", purpose: "Review crypto ACL or NAT exemption matches where applicable." },
    ],
  },
  {
    id: "host-reaches-gateway-only",
    category: "Routing",
    experience: "2-4 years",
    questionType: "Troubleshooting",
    question:
      "A workstation can ping its default gateway but cannot reach another network. What would you check?",
    answer:
      "Gateway reachability confirms only the local path to that gateway. I would verify the client's address, mask, and destination; check the source gateway's route and the return route; then inspect ACLs, firewall policy, NAT where relevant, and the destination service. I would compare tests by IP and hostname to separate routing from DNS.",
    scenario:
      "Users in one subnet can reach their SVI but cannot access a server subnet after a routing change.",
    steps: [
      "Confirm scope and test the exact destination by IP, then by name if applicable.",
      "Check the client address, mask, gateway, and route decision on the gateway.",
      "Verify forward and return routes and inspect filtering at each Layer 3 boundary.",
      "Test the required application port and correlate device logs before proposing a narrow approved change.",
    ],
    commands: [
      { command: "ipconfig /all", purpose: "Windows: verify client IP parameters, gateway, and DNS." },
      { command: "show ip route <destination>", purpose: "Check the selected route toward the destination." },
      { command: "show access-lists", purpose: "Inspect relevant ACL entries and counters." },
      { command: "traceroute <destination>", purpose: "Observe the routed path where probes are permitted." },
    ],
  },
  {
    id: "duplicate-ip-address",
    category: "Troubleshooting",
    experience: "0-2 years",
    questionType: "Troubleshooting",
    question:
      "A user intermittently loses connectivity and reports a duplicate-IP warning. How do you investigate?",
    answer:
      "I would record the affected IP, MAC addresses, VLAN, and timestamps, then determine whether the address is assigned by DHCP or statically. Check DHCP leases and exclusions against approved static allocations, inspect ARP mappings for changes, and locate the MAC addresses on the switch. Resolve the conflicting assignment through the address-management process and verify stable reachability afterward.",
    scenario:
      "Two devices in the same office VLAN intermittently claim the same IPv4 address after a printer was replaced.",
    steps: [
      "Confirm the warning and capture the address and interface details from both devices.",
      "Check DHCP lease history, reservations, exclusions, and the documented static-IP range.",
      "Compare ARP entries and trace each MAC address to its switch port.",
      "Correct the unauthorized or stale assignment, then monitor for renewed conflicts.",
    ],
    commands: [
      { command: "ipconfig /all", purpose: "Windows: check the client address and whether DHCP is enabled." },
      { command: "arp -a", purpose: "Inspect the local IPv4-to-MAC cache for the disputed address." },
      { command: "show ip arp <address>", purpose: "Check the Layer 3 device's ARP entry where supported." },
      { command: "show mac address-table address <mac>", purpose: "Locate a device MAC on the switching path." },
    ],
  },
  {
    id: "ospf-neighbor-flapping",
    category: "Routing",
    experience: "4-6 years",
    questionType: "Troubleshooting",
    question:
      "An OSPF adjacency repeatedly drops and reforms. How would you find the cause?",
    answer:
      "Correlate adjacency transitions with interface state, errors, and device logs before changing protocol timers. Check Layer 1/2 stability, packet loss, CPU or control-plane pressure, MTU, authentication, area and timer consistency, network type, and recent changes. On a broadcast segment, distinguish expected 2-Way relationships between DROTHER routers from actual adjacency failure.",
    scenario:
      "A routed uplink remains mostly operational, but remote routes disappear briefly several times each hour.",
    steps: [
      "Record neighbor states, transition times, affected interfaces, and route impact.",
      "Check interface counters, link-flap logs, utilization, and the physical or provider path.",
      "Compare OSPF interface parameters and MTU at both ends; inspect CPU and control-plane drops.",
      "Make only an evidence-based approved correction, then confirm adjacency and route stability over time.",
    ],
    commands: [
      { command: "show ip ospf neighbor", purpose: "Check neighbor state and uptime where available." },
      { command: "show ip ospf interface <interface>", purpose: "Compare area, timers, network type, and interface parameters." },
      { command: "show interfaces <interface>", purpose: "Review link state, errors, drops, and negotiated settings." },
      { command: "show logging", purpose: "Correlate link and OSPF events by timestamp." },
    ],
  },
  {
    id: "broadcast-storm",
    category: "Switching",
    experience: "4-6 years",
    questionType: "Troubleshooting",
    question:
      "Users across a site experience a sudden broadcast storm. How do you contain and troubleshoot it?",
    answer:
      "First establish the scope and protect availability using the organization's incident procedure. Look for rapidly rising broadcast rates, MAC flapping, topology changes, and a Layer 2 loop or misconfigured redundant link. If containment is needed, isolate only the suspected segment through an approved action; do not disable spanning tree network-wide. Restore connectivity carefully and verify that the loop is removed.",
    scenario:
      "Switch CPU and broadcast counters rise sharply after an unmanaged switch is connected in a meeting room.",
    steps: [
      "Confirm affected VLANs, switches, ports, and the timing of the increase.",
      "Review spanning-tree state and topology changes, MAC moves, interface rates, and logs.",
      "Trace the suspected loop or unauthorized bridge and coordinate a scoped containment action.",
      "Correct the cabling or configuration, then verify broadcast levels and endpoint recovery.",
    ],
    commands: [
      { command: "show spanning-tree detail", purpose: "Review topology changes and their source ports." },
      { command: "show mac address-table", purpose: "Look for MAC addresses moving between ports." },
      { command: "show interfaces", purpose: "Check interface rates, errors, and drops." },
      { command: "show logging", purpose: "Correlate STP and interface events with the incident." },
    ],
  },
  {
    id: "bgp-prefix-not-advertised",
    category: "Routing",
    experience: "4-6 years",
    questionType: "Troubleshooting",
    question:
      "A BGP network is reachable locally but is not being advertised to a neighbor. What do you verify?",
    answer:
      "Separate local route availability from BGP origination and outbound policy. Verify that the exact prefix exists in the routing table if the configured network statement requires it, then check the correct address family, neighbor state, outbound prefix lists or route maps, and next-hop or aggregation behavior. Confirm what the neighbor receives using supported advertised-route commands and the peer's view.",
    scenario:
      "After adding a customer prefix, the local router has a route for it but the upstream peer does not see it.",
    steps: [
      "Confirm the exact prefix and mask and verify the route is present in the expected routing table.",
      "Check BGP neighbor state, address-family activation, and the route-origination method.",
      "Inspect outbound route maps, prefix lists, communities, and aggregation or suppression behavior.",
      "Verify advertised and received routes at both ends and confirm the approved policy change.",
    ],
    commands: [
      { command: "show ip route <prefix>", purpose: "Verify the exact prefix is installed locally." },
      { command: "show ip bgp <prefix>", purpose: "Inspect BGP state and attributes for the prefix." },
      { command: "show ip bgp neighbors <peer> advertised-routes", purpose: "Check routes offered to a neighbor where supported." },
      { command: "show ip prefix-list", purpose: "Review prefix filters that may deny the route." },
      { command: "show route-map", purpose: "Inspect outbound policy applied to the neighbor." },
    ],
  },
  {
    id: "vlan-server-connectivity",
    category: "Switching",
    experience: "2-4 years",
    questionType: "Troubleshooting",
    question:
      "Switches are connected, but users in one VLAN cannot reach a server in another VLAN. What do you check?",
    answer:
      "Verify that the user and server ports belong to the intended VLANs, the VLAN is active and carried across every required trunk, and spanning tree is forwarding on the path. Then check each host's IP settings and gateway, the Layer 3 SVI or router subinterfaces, routes in both directions, and ACL or firewall policy. A Layer 2 trunk alone does not provide inter-VLAN routing.",
    scenario:
      "Users in VLAN 20 can reach local printers but cannot connect to an application server in VLAN 40 after a new access switch was installed.",
    steps: [
      "Compare the affected client and server IP, subnet, VLAN, and default gateway with known-good hosts.",
      "Verify VLAN existence, access-port assignments, trunk allowed lists, and STP forwarding state end to end.",
      "Check SVI or router-subinterface state, route selection, and return routing.",
      "Test the required application port and inspect ACL or firewall counters before requesting a scoped change.",
    ],
    commands: [
      { command: "show vlan brief", purpose: "Verify VLANs and access-port membership." },
      { command: "show interfaces trunk", purpose: "Check trunk state and VLAN allowance across the path." },
      { command: "show spanning-tree vlan <vlan-id>", purpose: "Verify STP forwarding state for the affected VLAN." },
      { command: "show ip interface brief", purpose: "Check gateway SVI or routed interface status." },
      { command: "show ip route <server-subnet>", purpose: "Verify a route toward the server network." },
      { command: "show access-lists", purpose: "Review any relevant policy and match counters." },
    ],
  },
  {
    id: "wired-user-no-internet",
    category: "Services",
    experience: "0-2 years",
    questionType: "Troubleshooting",
    question:
      "A wired user can reach local resources but not the internet. How do you isolate the failure?",
    answer:
      "Check whether the issue affects one user, one VLAN, or the whole site. Verify the client address, gateway, and DNS; test gateway and external IP reachability separately; then check the default route, edge firewall policy, NAT translations, and upstream status. If external IPs work but names do not, investigate DNS rather than changing routing.",
    scenario:
      "A user can print to a local printer and reach the gateway, but web sites fail to load.",
    steps: [
      "Compare the user's IP settings and test a known local service and default gateway.",
      "Test an approved external IP and hostname separately to distinguish routing from DNS.",
      "Check the edge default route, firewall logs or policy, and NAT state for the affected source.",
      "Compare with a working VLAN or user, then validate any approved fix with both name and application tests.",
    ],
    commands: [
      { command: "ipconfig /all", purpose: "Windows: verify address, gateway, DNS, and DHCP details." },
      { command: "nslookup <hostname>", purpose: "Check whether the configured DNS resolver returns an answer." },
      { command: "show ip route 0.0.0.0", purpose: "Verify an installed default route on a Cisco router." },
      { command: "show ip nat translations", purpose: "Check for translations after an authorized test flow." },
      { command: "show logging", purpose: "Review available edge-device events for the test window." },
    ],
  },
  {
    id: "bgp-route-not-selected",
    category: "Routing",
    experience: "4-6 years",
    question:
      "A BGP prefix is visible from a neighbor but is not installed as the best route. What do you inspect?",
    answer:
      "I would distinguish receipt from acceptance, best-path selection, and installation into the routing table. I would inspect policy, next-hop reachability, route attributes, local preference, AS path, origin, MED, and whether another protocol has a competing route, using the platform's supported BGP commands.",
    scenario:
      "A newly advertised public prefix appears in the BGP table but traffic continues to use an older path.",
    steps: [
      "Confirm the prefix is received and accepted from the expected neighbor.",
      "Inspect best-path status and compare attributes with competing paths.",
      "Verify the BGP next hop resolves and review import/export policy and address family.",
      "Check whether a more-specific route or another routing source changes forwarding.",
      "Make policy changes only after validating their impact with the routing team and peer.",
    ],
    commands: [
      { command: "show ip bgp <prefix>", purpose: "Inspect candidate paths, attributes, and best-path status on IOS." },
      { command: "show ip bgp summary", purpose: "Check neighbor state and prefix counts." },
      { command: "show ip route <prefix>", purpose: "Verify the route selected for forwarding." },
      { command: "show ip bgp neighbors <peer> received-routes", purpose: "Review received routes where soft-reconfiguration and platform support allow it." },
    ],
  },
  {
    id: "change-caused-outage",
    category: "Change Management",
    experience: "4-6 years",
    question:
      "A network change causes unexpected impact beyond the planned scope. How do you respond?",
    answer:
      "I would stop further rollout, protect service, and follow the approved incident and rollback plan. I would communicate the scope and decision, preserve the current evidence, and avoid stacking additional changes until the cause and rollback safety are understood.",
    scenario:
      "A routing policy update intended for one site starts affecting traffic at multiple sites.",
    steps: [
      "Pause deployment and identify the affected services, sites, and change boundary.",
      "Compare the live configuration and routes with the recorded pre-change state.",
      "Use the documented rollback if it is safe and approved; otherwise escalate for a controlled recovery plan.",
      "Validate service from representative endpoints and monitor for recurrence.",
      "Document the timeline, impact, and prevention actions in the post-change review.",
    ],
    commands: [
      { command: "show archive config differences", purpose: "Compare current and archived configuration where config archive is enabled." },
      { command: "show ip route summary", purpose: "Check routing-table scale and summary changes." },
      { command: "show logging", purpose: "Correlate device events with the deployment timeline." },
      { command: "show running-config", purpose: "Capture current state for review before any approved recovery action." },
    ],
  },
  {
    id: "network-capacity-baseline",
    category: "Operations",
    experience: "4-6 years",
    question:
      "How would you prove whether a recurring performance issue is caused by network capacity?",
    answer:
      "I would establish a time-correlated baseline using interface utilization, errors, drops, queue depth, latency, and application measurements. A high utilization number alone is not proof; I would correlate it with the impacted traffic class, direction, time window, and user experience.",
    scenario:
      "A nightly backup window overlaps with reports of degraded voice and application performance.",
    steps: [
      "Collect time-series data for the relevant links, QoS classes, endpoints, and application response.",
      "Check whether drops or latency coincide with the reported impact and identify the affected direction.",
      "Compare with a normal day and determine whether the behavior is congestion, physical errors, or an application bottleneck.",
      "Recommend scheduling, QoS, or capacity changes based on measured evidence and validate after implementation.",
    ],
    commands: [
      { command: "show interfaces <interface>", purpose: "Review current rates, errors, drops, and queue indicators." },
      { command: "show policy-map interface <interface>", purpose: "Inspect class-level QoS rates and drops." },
      { command: "show interfaces counters errors", purpose: "Check for physical/interface errors that can resemble congestion." },
    ],
  },
  {
    id: "automation-config-drift",
    category: "Automation",
    experience: "4-6 years",
    question:
      "How do you detect and manage configuration drift when network devices are automated?",
    answer:
      "I would define an approved source of truth, use version-controlled templates or desired state, and run a read-only comparison before applying changes. Automation should be idempotent, scoped, reviewed, and tested in a lab or canary group, with backups and a rollback path.",
    scenario:
      "A manual change on one access switch fixes an incident but leaves it different from the standard configuration.",
    steps: [
      "Record the emergency change and update the change or incident record.",
      "Compare live configuration with the approved source of truth and identify intentional versus accidental differences.",
      "Test the corrective automation against a lab device or a limited canary.",
      "Apply through the approved pipeline, verify operational state, and retain the resulting diff.",
    ],
    commands: [
      { command: "show running-config", purpose: "Collect the current configuration for controlled comparison." },
      { command: "ansible-playbook --check <playbook.yml>", purpose: "Run Ansible check mode when supported by the relevant modules." },
      { command: "git diff", purpose: "Review version-controlled template or source-of-truth changes before deployment." },
      { command: "terraform plan", purpose: "Preview infrastructure changes; review the plan before any apply operation." },
    ],
  },
];