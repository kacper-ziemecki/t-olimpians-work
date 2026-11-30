// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    OIJ (oij) - XVIII OIJ, I etap

    Obserwacje:
    1. Liczba wystąpień OIJ = suma po literach I: (liczba O przed nią) * (liczba J za nią).
    2. Budujemy napis z bloku A liter O i bloku B liter J, a litery I wstawiamy:
       - w blok O, za pierwszymi Y literami O: daje Y * B,
       - między blokami: daje A * B,
       - w blok J, tak że za nią stoi t liter J: daje A * t.
       Jedna I w bloku O, X / B liter I między blokami i jedna I w bloku J (t = X mod B) dają razem
       N = B * Y + A * X, dla dowolnych 0 <= Y <= A - 1 i X >= 0.
    3. Bierzemy B = floor(cbrt(N)) i A = B + 1. Wtedy B = -1 (mod A), więc Y = (-N) mod A,
       a X = (N - B * Y) / A jest całkowite i nieujemne (B * Y <= B^2 <= N).
    4. Długość: A + B + X / B + 2 <= 3B + 10, czyli ok. 3010 < 6000 dla N <= 10^9.
    Złożoność: O(długość napisu).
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
    ll B = 1;
    while((B + 1) * (B + 1) * (B + 1) <= n) B++; // B = floor(cbrt(N))
    ll A = B + 1;
    ll Y = (A - n % A) % A;  // obs. 3
    ll X = (n - B * Y) / A;

    string s;
    for(ll i = 0; i < A; i++){
        if(Y > 0 && i == Y) s += 'I'; // I z dokładnie Y literami O przed sobą: Y * B
        s += 'O';
    }
    s += string(X / B, 'I');          // każda daje A * B
    ll t = X % B;
    s += string(B - t, 'J');
    if(t > 0) s += 'I';               // za nią t liter J: A * t
    s += string(t, 'J');
    cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
