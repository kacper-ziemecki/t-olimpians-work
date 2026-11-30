// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Prezenty (pre) - XVI OIJ, I etap

    Obserwacje:
    1. Wszystkich cukierków jest S = N(N+1)/2. Każde z R dzieci dostaje S / R cukierków,
       a któreś dostaje pakunek N, więc S / R >= N, czyli R <= (N + 1) / 2.
    2. N nieparzyste: R = (N + 1) / 2 da się osiągnąć - pary (i, N - i) dla i = 1..(N-1)/2
       oraz sam pakunek N. Każde dziecko ma N cukierków.
    3. N parzyste: R jest całkowite, więc R <= N / 2. Pary (i, N + 1 - i) dla i = 1..N/2
       dają N / 2 prezentów po N + 1 cukierków.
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

void solve(){
    int n;
    cin >> n;
    if(n % 2 == 1){ // obs. 2
        cout << (n + 1) / 2 << endl;
        for(int i = 1; i <= (n - 1) / 2; i++) cout << "2 " << i << ' ' << n - i << endl;
        cout << "1 " << n << endl;
    }
    else{ // obs. 3
        cout << n / 2 << endl;
        for(int i = 1; i <= n / 2; i++) cout << "2 " << i << ' ' << n + 1 - i << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
