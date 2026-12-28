// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    PESEL (pes) - XXI OIJ, I etap

    Obserwacje:
    1. Miesiąc zapisany jest razem ze stuleciem: 81-92 to 18xx, 01-12 to 19xx, 21-32 to 20xx,
       41-52 to 21xx, 61-72 to 22xx. Reszta z dzielenia przez 20 daje miesiąc, a iloraz stulecie.
    2. Dzień musi mieścić się w miesiącu; luty ma 29 dni w roku przestępnym (np. 2000 tak, 1900 nie).
    3. Cyfra kontrolna to (10 - suma ważona % 10) % 10.
    4. Daty porównujemy jako jedną liczbę rok * 10000 + miesiąc * 100 + dzień.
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

void solve(){
    string s;
    cin >> s;
    auto dwie = [&](int i){ return (s[i] - '0') * 10 + (s[i + 1] - '0'); };

    int rok = dwie(0), mies = dwie(2), dzien = dwie(4);
    int stulecie[] = {1900, 2000, 2100, 2200, 1800};
    rok += stulecie[mies / 20];
    mies %= 20;

    int dni[] = {0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    if(rok % 400 == 0 || (rok % 4 == 0 && rok % 100 != 0)) dni[2] = 29;
    bool ok = mies >= 1 && mies <= 12 && dzien >= 1 && dzien <= dni[min(mies, 12)];

    int wagi[] = {1, 3, 7, 9, 1, 3, 7, 9, 1, 3}, suma = 0;
    for(int i = 0; i < 10; i++) suma += wagi[i] * (s[i] - '0');
    if((10 - suma % 10) % 10 != s[10] - '0') ok = false;

    if(!ok){
        cout << "PESEL jest niepoprawny!" << endl;
        return;
    }
    cout << "PESEL jest poprawny!" << endl;
    if(rok * 10000 + mies * 100 + dzien <= 20261021) cout << "PESEL jest z przeszlosci!" << endl;
    else cout << "PESEL jest z przyszlosci!" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
