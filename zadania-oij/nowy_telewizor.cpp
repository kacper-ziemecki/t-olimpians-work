// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Nowy telewizor (tel) - XIX OIJ, I etap

    Obserwacje:
    1. Ekran 16:9 o przekątnej d ma boki 16t i 9t, gdzie (16t)^2 + (9t)^2 = d^2, czyli
       t = d / sqrt(337). W centymetrach: szerokość = 2.54 * 16d / sqrt(337),
       wysokość = 2.54 * 9d / sqrt(337).
    2. Warunek wysokość <= H zapisujemy bez ułamków i pierwiastków:
       254 * 9d <= 100H * sqrt(337)  <=>  (254 * 9d)^2 <= 337 * (100H)^2 (analogicznie szerokość).
       Wszystko mieści się w long long, więc nie ma błędów zaokrągleń.
    3. Spośród pasujących modeli wybieramy największą przekątną, a gdy żaden nie pasuje - NIE.
    Złożoność: O(N).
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
    ll h, w;
    int n;
    cin >> h >> w >> n;
    ll best = -1;
    for(int i = 0; i < n; i++){
        ll d;
        cin >> d;
        ll wys = 254 * 9 * d, szer = 254 * 16 * d; // wymiary razy 100 * sqrt(337)  (obs. 2)
        if(wys * wys <= 337 * (100 * h) * (100 * h) && szer * szer <= 337 * (100 * w) * (100 * w))
            best = max(best, d);
    }
    if(best == -1) cout << "NIE" << endl;
    else cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
