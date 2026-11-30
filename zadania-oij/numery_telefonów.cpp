// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Numery telefonów (num) - XIX OIJ, I etap

    Obserwacje:
    1. Wszystkie kodowania mają tę samą długość, więc kolejność alfabetyczna to zwykła
       kolejność leksykograficzna: najszybciej zmienia się ostatnia litera, potem przedostatnia...
    2. To jest system pozycyjny o mieszanych podstawach - cyfra i ma podstawę równą liczbie
       jej liter (3 albo 4). K-te kodowanie (od 1) to zapis liczby K - 1 w tym systemie:
       idąc od końca, litera = (K - 1) mod podstawa, potem dzielimy przez podstawę.
    3. Kodowań jest najwyżej 4^21 < 4.5 * 10^12 - mieści się w long long.
    Złożoność: O(długość numeru).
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

const string klaw[10] = {"", "", "ABC", "DEF", "GHI", "JKL", "MNO", "PQRS", "TUV", "WXYZ"};

void solve(){
    string num;
    ll k;
    cin >> num >> k;
    k--; // numerujemy sposoby od 0
    string res = num;
    for(int i = (int)num.size() - 1; i >= 0; i--){ // obs. 2
        const string &lit = klaw[num[i] - '0'];
        res[i] = lit[k % lit.size()];
        k /= lit.size();
    }
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
