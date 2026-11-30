// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Parzysta suma (par) - XX OIJ, I etap

    Obserwacje:
    1. Suma dwóch liczb jest parzysta <=> obie liczby mają tę samą parzystość
       (parzysta + parzysta albo nieparzysta + nieparzysta).
    2. Parzystości są tylko 2, a liczb są 3, więc z zasady szufladkowej Dirichleta
       zawsze dwie z nich mają tę samą parzystość. Odpowiedź to zawsze TAK.
    3. Wystarczy sprawdzić 3 pary: (A,B), (A,C), (B,C) i wypisać pierwszą o parzystej sumie.
    4. Suma może wynieść 2 * 10^9 > INT_MAX, więc trzymamy liczby w long long.
    Złożoność: O(1).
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
    ll a[3];
    cin >> a[0] >> a[1] >> a[2];

    // sprawdzamy pary (A,B), (A,C), (B,C) - z obs. 2 któraś na pewno ma parzystą sumę
    for(int i = 0; i < 3; i++)
        for(int j = i + 1; j < 3; j++)
            if((a[i] + a[j]) % 2 == 0){
                cout << "TAK" << endl << a[i] << ' ' << a[j] << endl;
                return;
            }

    cout << "NIE" << endl; // nigdy się nie wykona (obs. 2)
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
