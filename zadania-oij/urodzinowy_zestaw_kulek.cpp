// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Urodzinowy zestaw kulek (uro) - XII MOI, zawody indywidualne, etap III

    Obserwacje:
    1. k = 1: liczby są różne, więc żadna para nie jest zabroniona - wynik n.
    2. k >= 2: zabronione pary łączą x z k*x, więc liczby rozpadają się na łańcuchy
       x, kx, k^2 x, ... (ścieżki). Z łańcucha długości L wybierzemy najwyżej ceil(L/2) liczb.
    3. Zachłannie od najmniejszej: bierzemy x, chyba że wzięliśmy już x / k. Na każdym łańcuchu
       daje to elementy 1., 3., 5., ... czyli ceil(L/2). Używamy tylko dzielenia - brak przepełnień.
    Złożoność: O(n log n).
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

void solve(){
    int n;
    long long k;
    cin >> n >> k;
    vector<long long> a(n);
    for(auto &x : a) cin >> x;
    if(k == 1){ cout << n << endl; return; }
    sort(a.begin(), a.end());
    vector<bool> wziete(n, false);
    int wynik = 0;
    for(int i = 0; i < n; i++){
        bool ok = true;
        if(a[i] % k == 0){
            long long d = a[i] / k;
            int j = lower_bound(a.begin(), a.end(), d) - a.begin();
            if(j < n && a[j] == d && wziete[j]) ok = false;
        }
        if(ok){ wziete[i] = true; wynik++; }
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
