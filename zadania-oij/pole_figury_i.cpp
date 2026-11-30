// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pole figury I (fig) - XIX OIJ, I etap

    Obserwacje:
    1. Niech figura mieści się w prostokącie w x h (najmniejszym). Każda kolumna tego prostokąta
       jest przecięta przez brzeg figury co najmniej 2 razy (u góry i u dołu), więc ruchów
       poziomych jest >= 2w; analogicznie pionowych >= 2h. Zatem opis ma >= 2(w + h) znaków,
       a w środku jest co najwyżej w * h kratek.
    2. Szukamy więc min (w + h) przy w * h >= N, czyli min po w z w + ceil(N / w).
       Optymalne w nie przekracza ceil(sqrt(N)) - sprawdzamy wszystkie (ok. 3.2 * 10^5).
    3. Długość 2(w + h) jest osiągalna dla dokładnie N kratek: prostokąt w x (h - 1) i nad nim
       niepełny wiersz k = N - w(h - 1) kratek (1 <= k <= w). Taki "schodek" ma obwód 2(w + h):
       G^h P^k D P^(w-k) D^(h-1) L^w.
    Złożoność: O(sqrt(N) + długość wyniku).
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

typedef long long ll;

void solve(){
    ll n;
    cin >> n;
    ll w = 0, h = 0;
    for(ll a = 1; (a - 1) * (a - 1) < n; a++){ // a <= ceil(sqrt(N))  (obs. 2)
        ll b = (n + a - 1) / a;
        if(w == 0 || a + b < w + h){ w = a; h = b; }
    }
    ll k = n - w * (h - 1); // kratki w górnym, niepełnym wierszu  (obs. 3)
    string s;
    s += string(h, 'G');
    s += string(k, 'P');
    s += 'D';
    s += string(w - k, 'P');
    s += string(h - 1, 'D');
    s += string(w, 'L');
    cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
