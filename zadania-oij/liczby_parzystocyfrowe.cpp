// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Liczby parzystocyfrowe (par) - XIV OIJ, I etap

    Obserwacje:
    1. Cyfry parzyste 0, 2, 4, 6, 8 to podwojone cyfry systemu piątkowego 0..4.
    2. Liczby parzystocyfrowe (razem z zerem) uporządkowane rosnąco odpowiadają kolejnym liczbom
       w systemie piątkowym: k-ta (od zera) to zapis k w systemie piątkowym z podwojonymi cyframi.
    3. Zero jest na pozycji 0, więc N-ta dodatnia to zapis piątkowy N z podwojonymi cyframi.
       Wynik ma do 26 cyfr - budujemy go jako napis.
    Złożoność: O(log N).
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
    long long n;
    cin >> n;
    string s;
    while(n > 0){
        s += char('0' + 2 * (n % 5)); // cyfra piątkowa -> cyfra parzysta
        n /= 5;
    }
    reverse(s.begin(), s.end());
    cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
