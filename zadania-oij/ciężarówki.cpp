// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ciężarówki (cie) - XV OIJ, III etap

    Obserwacje:
    1. Bez straty ogólności X_A < X_B (inaczej odbijamy oś). Niech F(t) - najdalszy punkt, w którym
       neseser może być w chwili t (front). Neseser może też "czekać" (ciężarówka zawraca w miejscu),
       więc osiągalny jest cały przedział [X_A, F(t)]. Odpowiedź to pierwsze t, w którym F(t) = X_B.
    2. Przekazanie wolniejszej ciężarówce nic nie daje (jej zasięg zawiera się w zasięgu szybszej),
       więc front jest łamaną wypukłą: kolejne odcinki mają rosnące prędkości.
    3. Dodajemy ciężarówki w kolejności rosnącej prędkości. Nowa ciężarówka j jest najszybsza,
       więc front zmienia się tylko od chwili tau_j, w której j dociera do frontu - od tej chwili
       front to półprosta o nachyleniu V_j:
       - ciężarówka przed X_A: wraca do frontu, tau_j to rozwiązanie F(t) = X_j - V_j t, a potem
         jedzie z neseserem do przodu: y = 2p - X_j + V_j t, gdzie p = F(tau_j);
       - ciężarówka za X_A (lub w X_A): goni front, F(t) = X_j + V_j t, potem y = X_j + V_j t
         (jakby wiozła neseser od początku). Jeśli nie jest szybsza od frontu, nigdy go nie dogoni.
    4. Front trzymamy na stosie odcinków (początek, prosta). Moment spotkania szukamy binarnie
       (funkcja różnicy jest monotoniczna), potem zdejmujemy odcinki zaczynające się po tau_j
       i wkładamy nową półprostą. Na końcu szukamy binarnie chwili, gdy front osiąga X_B.
    Złożoność: O(N log N).
*/
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef long double ld;
struct Seg{ ld s, w, v; }; // front: y = w + v * t dla t >= s

vector<Seg> st;
ld val(int k, ld t){ return st[k].w + st[k].v * t; }

void solve(){
    int n;
    long long A, B;
    cin >> n >> A >> B;
    vector<pair<long long, long long>> tr(n); // (V, X)
    for(auto &p : tr) cin >> p.second >> p.first;
    cout << fixed << setprecision(9);
    if(A == B){ cout << 0.0 << endl; return; }
    if(A > B){ A = -A; B = -B; for(auto &p : tr) p.second = -p.second; } // odbicie osi
    sort(tr.begin(), tr.end()); // rosnąco po prędkości

    st.pb({0, (ld)A, 0}); // na początku neseser leży w X_A
    for(auto &p : tr){
        ld v = p.first, x = p.second, tau, w;
        if(x > A){
            // największe k, dla którego front w chwili s_k jest jeszcze przed lewym brzegiem zasięgu
            int lo = 0, hi = st.size() - 1;
            while(lo < hi){
                int mid = (lo + hi + 1) / 2;
                ld s = st[mid].s;
                if(val(mid, s) <= x - v * s) lo = mid; else hi = mid - 1;
            }
            tau = (x - st[lo].w) / (st[lo].v + v);
            w = 2 * (x - v * tau) - x;
        }
        else{
            if(x == A) tau = 0;
            else{
                // największe k, dla którego ciężarówka w chwili s_k jest jeszcze za frontem
                int lo = 0, hi = st.size() - 1;
                while(lo < hi){
                    int mid = (lo + hi + 1) / 2;
                    ld s = st[mid].s;
                    if(x + v * s < val(mid, s)) lo = mid; else hi = mid - 1;
                }
                if(st[lo].v >= v) continue; // nigdy nie dogoni frontu
                tau = (st[lo].w - x) / (v - st[lo].v);
            }
            w = x;
        }
        while(!st.empty() && st.back().s >= tau) st.pop_back();
        st.pb({tau, w, v});
    }

    // chwila, w której front osiąga X_B
    int lo = 0, hi = st.size() - 1;
    while(lo < hi){
        int mid = (lo + hi + 1) / 2;
        if(val(mid, st[mid].s) <= B) lo = mid; else hi = mid - 1;
    }
    cout << (B - st[lo].w) / st[lo].v << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
