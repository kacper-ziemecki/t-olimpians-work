// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech pierwsza karta to k. Faza 1 sprowadza kolejno k-1,...,1 na poczatek. Jesli pozostale karty k+1..n byly rosnaco,
//    koniec. W przeciwnym razie faza 2 sprowadza n, n-1, ..., 1 (posortowanie nie nastapi wczesniej, bo 1 musi byc na poczatku).
// 2. Koszt sprowadzenia karty to liczba kart przed nia. Karty juz przeniesione sa zawsze przed nia,
//    a kazda inna jest przed nia w polowie permutacji.
// 3. Faza 1, karta i: (k-i) + (i-1 + n-k)/2 srednio. Permutacji o ustalonym k jest (n-1)!.
// 4. Faza 2, karta k+j (j=1..r, r=n-k): (n-k-j) + k + (j-1)/2, a potem k kart po n-1.
//    Odejmujemy permutacje z posortowana reszta: jest ich (n-1)!/r!, a kazda kosztowalaby n(n-1).
// 5. Modul nie musi byc pierwszy, wiec liczymy podwojona sume i mnozymy przez (n-1)!/2 = 3*4*...*(n-1).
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
    ll n,m;
    cin >> n >> m;
    if(n==2){
        cout << 1%m << '\n';
        return;
    }
    ll half=1;                               // (n-1)!/2
    for(ll i=3;i<n;i++) half=half*i%m;
    ll sum=0,sub=0,q=1;                      // q = (n-1)!/r!
    for(ll k=1;k<=n;k++){
        ll r=n-k;
        sum+=k*(k-1)+(k-1)*(k-2)/2+(k-1)*r;              // podwojona faza 1
        sum+=r*(2*n-1)-r*(r+1)/2+2*k*(n-1);              // podwojona faza 2
        sum%=m;
        sub=(sub+q*(n*(n-1)%m))%m;
        if(r) q=q*r%m;
    }
    cout << ((sum*half-sub)%m+m)%m << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
