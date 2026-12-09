// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wyburzanie (wyb) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Dla k domów i wyburzonego j średnia to x = (k(k+1)/2 - j) / (k - 1). Dla j od k do 1 przyjmuje
       wartości od k/2 do (k+2)/2, więc k należy do [2x - 2, 2x] - sprawdzamy kilka kandydatów.
    2. j = k(k+1)/2 - a(k-1)/b musi być całkowite, a nwd(a, b) = 1, więc b | (k - 1). Do tego
       1 <= j <= k i k >= 2.
    3. Wynik to najmniejsze dobre j lub NIE. Wartości do 2 * 10^18 mieszczą się w long long.
    Złożoność: O(1) na zapytanie.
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
    cin >> n;
    while(n--){
        long long a, b;
        cin >> a >> b;
        long long best = LLONG_MAX, k0 = 2 * a / b;
        for(long long k = max(2LL, k0 - 3); k <= k0 + 1; k++){
            if((k - 1) % b != 0) continue;
            long long j = k * (k + 1) / 2 - a * ((k - 1) / b);
            if(1 <= j && j <= k) best = min(best, j);
        }
        if(best == LLONG_MAX) cout << "NIE" << endl;
        else cout << best << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
