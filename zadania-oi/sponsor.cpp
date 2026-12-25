// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy najdluzszego (scisle) malejacego podciagu - niekoniecznie spojnego.
// 2. Po zmianie znaku liczb jest to najdluzszy rosnacy podciag (LIS) w O(n log n):
//    kon[i] = najmniejszy mozliwy koniec rosnacego podciagu dlugosci i+1.
// 3. Czasy maja dokladnie 3 cyfry po przecinku, wiec czytamy je jako liczby calkowite (tysieczne sekundy).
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
    vector<int> kon;
    while(n--){
        string s;
        cin >> s;
        int x = 0;
        for(char c : s) if(isdigit(c)) x = x * 10 + c - '0'; // pomijamy kropke
        x = -x; // malejacy -> rosnacy
        auto it = lower_bound(kon.begin(), kon.end(), x);
        if(it == kon.end()) kon.pb(x);
        else *it = x;
    }
    cout << kon.size() * 100 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
