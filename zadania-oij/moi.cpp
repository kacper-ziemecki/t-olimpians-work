// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    MOI (moi) - XIII OIG, zawody indywidualne (próbne), etap III

    Obserwacje:
    1. Wynikowy szlaczek to (MOI)^k, a S musi być jego podciągiem. Dopisujemy 3k - |S| liter,
       więc szukamy najmniejszego k.
    2. Zachłannie dopasowujemy S do nieskończonego MOIMOI...: każdą literę stawiamy na najbliższej
       pasującej pozycji za poprzednią (wcześniej nigdy nie jest gorzej).
    3. Jeśli ostatnia litera trafiła na pozycję p (liczoną od 0), to k = p / 3 + 1.
    Złożoność: O(|S|).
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
    string s;
    cin >> s;
    const string wzor = "MOI";
    long long p = -1; // pozycja ostatnio dopasowanej litery w MOIMOI...
    for(char c : s){
        p++;
        while(wzor[p % 3] != c) p++;
    }
    long long k = p / 3 + 1;
    cout << 3 * k - (long long)s.size() << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
