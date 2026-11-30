// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Artykuły prawne (art) - XVIII OIJ, I etap

    Obserwacje:
    1. Punkty idą blokami po 26: blok 0 to a..z, blok 1 to za..zz, blok 2 to zza..zzz, itd.
       W bloku k dopisek to k liter 'z' i jedna litera a..z.
    2. Dla N: k = (N - 1) / 26, a ostatnia litera to 'a' + (N - 1) % 26.
       Np. N = 30: k = 1, litera 'd' -> "zd".
    Złożoność: O(N / 26) - długość wypisywanego napisu.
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
    int k = (n - 1) / 26;             // ile liter 'z' na początku (numer bloku)
    char ostatnia = 'a' + (n - 1) % 26; // litera w obrębie bloku
    cout << string(k, 'z') << ostatnia << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
